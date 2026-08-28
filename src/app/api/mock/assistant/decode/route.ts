import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { computeFacts } from "@/lib/assistant/provider";
import { loadClaim, loadMember } from "@/mock/store";
import { getDemoOffsetDays, getLang, todayISO, COOKIE } from "@/lib/session";
import { translate } from "@/i18n";
import type { Intent } from "@/lib/rules/types";

export const dynamic = "force-dynamic";

type Part = { type: "text"; text: string } | { type: "image_url"; image_url: { url: string } };

/** "Decode a rejection": reads a pasted EPFO message or a screenshot and explains it, grounded
 * in the member's OWN open issues. GPT-4o via OpenRouter. Signed-in only (cost gate); honest,
 * no-model fallback so a public URL never depends on the key. */
export async function POST(req: Request) {
  const jar = await cookies();
  const uan = jar.get(COOKIE.uan)?.value;
  const lang = await getLang();
  const t = (k: string) => translate(lang, k);
  if (!uan) return NextResponse.json({ error: "sign_in", text: t("decode.signIn") }, { status: 401 });

  let body: { text?: string; image?: string };
  try {
    body = (await req.json()) as { text?: string; image?: string };
  } catch {
    return NextResponse.json({ error: "bad_json" }, { status: 400 });
  }
  const text = String(body.text ?? "").slice(0, 2000);
  const image = typeof body.image === "string" && body.image.startsWith("data:image/") ? body.image.slice(0, 2_600_000) : undefined;
  if (!text.trim() && !image) return NextResponse.json({ error: "empty", text: t("decode.empty") }, { status: 400 });

  const member = await loadMember(uan);
  if (!member) return NextResponse.json({ error: "unknown_uan" }, { status: 404 });
  const intent = (jar.get(COOKIE.intent)?.value as Intent | undefined) ?? "full_withdrawal";
  const claim = await loadClaim();
  const asOf = todayISO(await getDemoOffsetDays());
  const { preflight, sel } = computeFacts({ member, intent, asOf, lang, form121: Boolean(claim?.form121) });

  const openIssues = preflight.checks
    .filter((c) => c.status !== "pass")
    .map((c) => ({
      code: c.reasonCode ?? c.id,
      says: t(c.messageKey),
      fix: c.fix ? { who: t(`common.${c.fix.actor === "member" ? "you" : c.fix.actor}`), selfServe: c.fix.selfServe, steps: t(c.fix.stepsKey) } : null,
    }));
  const facts = { language: lang === "hi" ? "Hindi" : "English", member: { name: member.name }, openIssues, forms: sel.forms };

  const key = process.env.OPENROUTER_API_KEY ?? process.env.OPENROUTER_KEY ?? process.env.OPENAI_API_KEY;
  if (!key) return NextResponse.json({ text: t("decode.noKey"), provider: "scripted" }, { headers: { "cache-control": "no-store" } });

  const system =
    "You are Sahayak inside PF Nikaalo, an independent (non-government) prototype for EPFO PF withdrawals. The user pasted an EPFO rejection message or a screenshot of a portal error. Reply in the language named in FACTS.language, in at most 4 short sentences: (1) say in plain words what the message means; (2) if it matches one of FACTS.openIssues, name that issue and the exact fix and who does it; (3) if it does not match or is unreadable, say so and tell them to run the 13 checks. Never invent numbers, never claim to be an official government service, no legal advice, no exclamation marks.";
  const userContent: Part[] = [{ type: "text", text: `FACTS: ${JSON.stringify(facts)}\n\nUSER PASTED: ${text || "(screenshot attached)"}` }];
  if (image) userContent.push({ type: "image_url", image_url: { url: image } });

  try {
    const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json", "x-title": "PF Nikaalo" },
      body: JSON.stringify({
        model: process.env.OPENROUTER_MODEL_VISION ?? "openai/gpt-4o",
        max_tokens: 320,
        messages: [{ role: "system", content: system }, { role: "user", content: userContent }],
      }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!r.ok) return NextResponse.json({ text: t("decode.fail"), provider: "scripted" }, { headers: { "cache-control": "no-store" } });
    const j = (await r.json()) as { choices?: { message?: { content?: string } }[] };
    const out = j.choices?.[0]?.message?.content?.trim();
    if (!out) return NextResponse.json({ text: t("decode.fail"), provider: "scripted" }, { headers: { "cache-control": "no-store" } });
    return NextResponse.json({ text: out, provider: "openai" }, { headers: { "cache-control": "no-store" } });
  } catch {
    return NextResponse.json({ text: t("decode.fail"), provider: "scripted" }, { headers: { "cache-control": "no-store" } });
  }
}

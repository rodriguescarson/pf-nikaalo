"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { useT } from "@/i18n/useT";
import { Icon } from "@/components/Icon";
import { SimulatedTag } from "@/components/SimulatedTag";
import { VoiceInput } from "@/components/VoiceInput";

/** "Decode a rejection": the citizen pastes an EPFO rejection message or a screenshot of a portal
 * error; GPT-4o (via OpenRouter) explains it in their language and maps it to their own fix.
 * Signed-in only. Grounded + honest; falls back to a helpful message when the key is off. */
export function DecodePanel({ defaultVoice = "hi-IN" }: { defaultVoice?: string }) {
  const t = useT();
  const [text, setText] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [answer, setAnswer] = useState<{ text: string; provider: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function onFile(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 4_000_000) {
      setError(t("decode.tooBig"));
      return;
    }
    setError(null);
    const reader = new FileReader();
    reader.onload = () => setImage(typeof reader.result === "string" ? reader.result : null);
    reader.readAsDataURL(f);
  }

  async function decode() {
    if (!text.trim() && !image) {
      setError(t("decode.empty"));
      return;
    }
    setLoading(true);
    setError(null);
    setAnswer(null);
    try {
      const r = await fetch("/api/mock/assistant/decode", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text, image }),
      });
      const j = (await r.json()) as { text?: string; provider?: string };
      if (j.text) setAnswer({ text: j.text, provider: j.provider ?? "scripted" });
      else setError(t("common.error"));
    } catch {
      setError(t("common.error"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="sheet mt-4 p-4 sm:p-5">
      <div className="flex items-center gap-2">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-cloth text-white">
          <Icon name="search" size={16} />
        </span>
        <span className="t-label text-ink">{t("decode.title")}</span>
        <span className="ml-auto"><SimulatedTag /></span>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-ink-2">{t("decode.intro")}</p>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={t("decode.placeholder")}
        rows={3}
        className="mt-3 w-full resize-y rounded-[var(--radius-cloth)] border border-rule bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-cloth"
      />

      <div className="mt-2.5"><VoiceInput defaultLang={defaultVoice} onText={(v) => setText((prev) => (prev ? prev + " " : "") + v)} /></div>

      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="tap inline-flex items-center gap-2 rounded-full border border-ink/20 px-3.5 py-2 t-label text-sm text-ink hover:bg-paper-2"
        >
          <Icon name="file" size={16} /> {image ? t("decode.imageAdded") : t("decode.addImage")}
        </button>
        {image ? (
          <button
            type="button"
            onClick={() => {
              setImage(null);
              if (fileRef.current) fileRef.current.value = "";
            }}
            className="text-sm text-ink-3 underline"
          >
            {t("decode.remove")}
          </button>
        ) : null}
        <input ref={fileRef} type="file" accept="image/*" onChange={onFile} className="hidden" />
        <button
          type="button"
          onClick={() => void decode()}
          disabled={loading}
          className="tap ml-auto inline-flex items-center gap-2 rounded-full bg-cloth px-4 py-2 t-label text-sm text-white hover:bg-cloth-deep disabled:opacity-60"
        >
          {loading ? t("decode.working") : (
            <>
              {t("decode.button")} <Icon name="arrowRight" size={15} />
            </>
          )}
        </button>
      </div>

      {error ? <p role="alert" className="mt-2 text-sm text-pencil">{error}</p> : null}

      {answer ? (
        <div className="mt-3 rounded-[var(--radius-cloth)] bg-paper-2 p-3.5 text-sm leading-relaxed text-ink">
          {answer.text}
          <div className="mt-2 flex items-center gap-1.5 text-2xs text-ink-3">
            <Icon name="check" size={12} /> {answer.provider === "openai" ? t("decode.aiTag") : t("common.simulated")}
          </div>
        </div>
      ) : null}

      <p className="mt-3 text-2xs leading-relaxed text-ink-3">{t("decode.privacy")}</p>
    </section>
  );
}

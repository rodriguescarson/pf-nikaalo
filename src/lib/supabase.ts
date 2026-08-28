import "server-only";

/** PF Nikaalo shared claims ledger on self-hosted Supabase (PostgREST). Every call is best-effort:
 * a failure never breaks the cookie-based citizen flow. This is what makes the officer/multi-user
 * side real — the citizen files, the field officer sees it here and acts on it. */
const BASE = process.env.PFN_SUPABASE_URL;
const KEY = process.env.PFN_SUPABASE_ANON_KEY;
export const supabaseEnabled = Boolean(BASE && KEY);

export type ClaimRow = {
  id: string; uan: string; member_name: string | null; forms: string[]; amount: number | null;
  submitted_at: string | null; intent: string | null; status: string; officer_note: string | null; updated_at: string;
};

function h(extra: Record<string, string> = {}): HeadersInit {
  return { apikey: KEY as string, authorization: `Bearer ${KEY as string}`, "content-type": "application/json", ...extra };
}

export async function mirrorClaim(c: { id: string; uan: string; member_name?: string; forms: string[]; amount?: number; submitted_at?: string; intent?: string }): Promise<void> {
  if (!supabaseEnabled) return;
  try {
    await fetch(`${BASE}/rest/v1/pfn_claims?on_conflict=id`, {
      method: "POST",
      headers: h({ Prefer: "resolution=merge-duplicates,return=minimal" }),
      body: JSON.stringify({ id: c.id, uan: c.uan, member_name: c.member_name ?? null, forms: c.forms, amount: c.amount ?? null, submitted_at: c.submitted_at ?? null, intent: c.intent ?? null, status: "SUBMITTED" }),
      signal: AbortSignal.timeout(6000),
    });
  } catch { /* best-effort */ }
}

export async function officerStatus(id: string): Promise<{ status: string; officer_note: string | null } | null> {
  if (!supabaseEnabled) return null;
  try {
    const r = await fetch(`${BASE}/rest/v1/pfn_claims?id=eq.${encodeURIComponent(id)}&select=status,officer_note`, { headers: h(), cache: "no-store", signal: AbortSignal.timeout(6000) });
    if (!r.ok) return null;
    const rows = (await r.json()) as { status: string; officer_note: string | null }[];
    return rows[0] ?? null;
  } catch { return null; }
}

export async function listClaims(): Promise<ClaimRow[]> {
  if (!supabaseEnabled) return [];
  try {
    const r = await fetch(`${BASE}/rest/v1/pfn_claims?select=*&order=updated_at.desc&limit=100`, { headers: h(), cache: "no-store", signal: AbortSignal.timeout(8000) });
    if (!r.ok) return [];
    return (await r.json()) as ClaimRow[];
  } catch { return []; }
}

export async function setClaimStatus(id: string, status: string, note?: string): Promise<boolean> {
  if (!supabaseEnabled) return false;
  try {
    const r = await fetch(`${BASE}/rest/v1/pfn_claims?id=eq.${encodeURIComponent(id)}`, {
      method: "PATCH", headers: h({ Prefer: "return=minimal" }),
      body: JSON.stringify({ status, officer_note: note ?? null, updated_at: new Date().toISOString() }),
      signal: AbortSignal.timeout(6000),
    });
    return r.ok;
  } catch { return false; }
}

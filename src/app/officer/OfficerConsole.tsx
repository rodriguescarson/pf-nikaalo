"use client";
import { useState } from "react";
import { useT } from "@/i18n/useT";
import type { ClaimRow } from "@/lib/supabase";
const ACTIONS = [{ s: "UNDER_PROCESS", k: "process" }, { s: "APPROVED", k: "approve" }, { s: "SETTLED", k: "settle" }, { s: "REJECTED", k: "reject" }] as const;
export function OfficerConsole({ claims }: { claims: ClaimRow[] }) {
  const t = useT();
  const [rows, setRows] = useState(claims);
  const [busy, setBusy] = useState<string | null>(null);
  async function act(id: string, status: string) {
    setBusy(id + status);
    const r = await fetch("/api/officer/status", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id, status }) });
    if (r.ok) setRows((rs) => rs.map((x) => (x.id === id ? { ...x, status } : x)));
    setBusy(null);
  }
  if (!rows.length) return <p className="text-sm text-ink-2">{t("officer.empty")}</p>;
  return (
    <div className="space-y-3">
      <p className="text-sm text-ink-2">{t("officer.count", { n: rows.length })}</p>
      <ul className="space-y-3">
        {rows.map((c) => (
          <li key={c.id} className="sheet p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="t-num text-ink">{c.id}</div>
                <div className="text-sm text-ink-2">{c.member_name} · UAN {c.uan} · {(c.forms ?? []).join(", ")} · ₹{c.amount}</div>
              </div>
              <span className="rounded-full bg-paper-2 px-3 py-1 t-label text-sm text-ink">{c.status}</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {ACTIONS.map((a) => (
                <button key={a.s} disabled={busy !== null || c.status === a.s} onClick={() => act(c.id, a.s)} className="tap rounded-full border border-ink/20 px-3 py-1.5 text-sm text-ink hover:bg-paper-2 disabled:opacity-40">
                  {t(`officer.action.${a.k}`)}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

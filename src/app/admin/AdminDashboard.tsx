"use client";
import { useState } from "react";
import { useT } from "@/i18n/useT";
import type { ClaimRow } from "@/lib/supabase";

type UserRow = { uan: string; name: string; active: boolean; eNom: boolean; aadhaar: boolean; pan: boolean; bankKyc: string; last4: string; employer: string; years: number; canSubmit: boolean; risk: string; blockers: string[] };
const ACTIONS = [{ s: "UNDER_PROCESS", k: "process" }, { s: "APPROVED", k: "approve" }, { s: "SETTLED", k: "settle" }, { s: "REJECTED", k: "reject" }] as const;

function Yn({ ok }: { ok: boolean }) { return <span className={ok ? "text-green" : "text-pencil"}>{ok ? "✓" : "✗"}</span>; }
function Stat({ label, value }: { label: string; value: number }) {
  return <div className="sheet p-3.5"><div className="text-2xs text-ink-3">{label}</div><div className="t-num mt-0.5 text-2xl text-ink">{value}</div></div>;
}

export function AdminDashboard({ users, claims, supabaseOn }: { users: UserRow[]; claims: ClaimRow[]; supabaseOn: boolean }) {
  const t = useT();
  const [rows, setRows] = useState(claims);
  const [busy, setBusy] = useState<string | null>(null);
  const settled = rows.filter((c) => c.status === "SETTLED").length;
  const pending = rows.filter((c) => !["SETTLED", "REJECTED"].includes(c.status)).length;
  async function act(id: string, status: string) {
    setBusy(id + status);
    const r = await fetch("/api/officer/status", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id, status }) });
    if (r.ok) setRows((rs) => rs.map((x) => (x.id === id ? { ...x, status } : x)));
    setBusy(null);
  }
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label={t("admin.stat.users")} value={users.length} />
        <Stat label={t("admin.stat.claims")} value={rows.length} />
        <Stat label={t("admin.stat.settled")} value={settled} />
        <Stat label={t("admin.stat.pending")} value={pending} />
      </div>

      <section>
        <h2 className="t-label mb-3 text-ink">{t("admin.usersTitle")}</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[42rem] text-sm">
            <thead>
              <tr className="t-label text-left text-2xs text-ink-3">
                <th className="py-2 pr-3">{t("admin.col.member")}</th><th className="pr-3">{t("admin.col.kyc")}</th><th className="pr-3">{t("admin.col.service")}</th><th>{t("admin.col.readiness")}</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.uan} className="border-t border-rule align-top">
                  <td className="py-2.5 pr-3"><div className="text-ink">{u.name}</div><div className="t-num text-2xs text-ink-3">UAN {u.uan}</div></td>
                  <td className="pr-3 text-ink-2">Aadhaar <Yn ok={u.aadhaar} /> · PAN <Yn ok={u.pan} /> · Bank <Yn ok={u.bankKyc === "verified"} /></td>
                  <td className="pr-3 text-ink-2">{u.years} yr · {u.employer}</td>
                  <td>{u.canSubmit ? <span className="rounded-full bg-tick-fill px-2.5 py-1 text-2xs text-green">{t("admin.ready")}</span> : <span className="rounded-full bg-ochre-fill px-2.5 py-1 text-2xs text-ochre">{t("admin.blocked")}: {u.blockers.join(", ") || u.risk}</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="t-label mb-3 text-ink">{t("admin.claimsTitle")}{supabaseOn ? "" : ` · ${t("admin.ledgerOff")}`}</h2>
        {rows.length ? (
          <ul className="space-y-2">
            {rows.map((c) => (
              <li key={c.id} className="sheet p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div><span className="t-num text-ink">{c.id}</span> <span className="text-sm text-ink-2">· {c.member_name} · ₹{c.amount ?? "—"}</span></div>
                  <span className="rounded-full bg-paper-2 px-3 py-1 t-label text-sm text-ink">{c.status}</span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {ACTIONS.map((a) => <button key={a.s} disabled={busy !== null || c.status === a.s} onClick={() => act(c.id, a.s)} className="tap rounded-full border border-ink/20 px-3 py-1.5 text-sm text-ink hover:bg-paper-2 disabled:opacity-40">{t(`officer.action.${a.k}`)}</button>)}
                </div>
              </li>
            ))}
          </ul>
        ) : <p className="text-sm text-ink-2">{t("officer.empty")}</p>}
      </section>
    </div>
  );
}

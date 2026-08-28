"use client";
import { useState, type FormEvent } from "react";
import { useT } from "@/i18n/useT";
import { Icon } from "@/components/Icon";
export function OfficerLogin() {
  const t = useT();
  const [code, setCode] = useState("");
  const [err, setErr] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    const r = await fetch("/api/officer/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code }) });
    if (r.ok) location.reload();
    else setErr(true);
  }
  return (
    <form onSubmit={submit} className="sheet max-w-sm p-6">
      <label className="t-label text-ink">{t("officer.codeLabel")}</label>
      <input value={code} onChange={(e) => { setCode(e.target.value); setErr(false); }} type="password" className="mt-2 w-full rounded-[var(--radius-cloth)] border border-rule bg-paper px-3 py-2.5 text-ink outline-none focus:border-cloth" placeholder={t("officer.codePlaceholder")} />
      {err ? <p className="mt-2 text-sm text-pencil">{t("officer.badCode")}</p> : null}
      <button className="btn-lime tap mt-4 inline-flex items-center gap-2 rounded-full px-5 py-2.5 t-label">{t("officer.enter")} <Icon name="arrowRight" size={16} /></button>
      <p className="mt-3 text-2xs leading-relaxed text-ink-3">{t("officer.hint")}</p>
    </form>
  );
}

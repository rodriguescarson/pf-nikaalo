"use client";
import { useState, type FormEvent } from "react";
import { useT } from "@/i18n/useT";
import { Icon } from "@/components/Icon";
export function AdminLogin() {
  const t = useT();
  const [code, setCode] = useState("");
  const [err, setErr] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    const r = await fetch("/api/admin/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code }) });
    if (r.ok) location.reload();
    else setErr(true);
  }
  return (
    <form onSubmit={submit} className="sheet max-w-sm p-6">
      <div className="flex items-center gap-2 t-label text-ink"><Icon name="lock" size={18} /> {t("admin.codeLabel")}</div>
      <input value={code} onChange={(e) => { setCode(e.target.value); setErr(false); }} type="password" className="mt-3 w-full rounded-[var(--radius-cloth)] border border-rule bg-paper px-3 py-2.5 text-ink outline-none focus:border-cloth" placeholder={t("admin.codePlaceholder")} />
      {err ? <p className="mt-2 text-sm text-pencil">{t("admin.badCode")}</p> : null}
      <button className="btn-lime tap mt-4 inline-flex items-center gap-2 rounded-full px-5 py-2.5 t-label">{t("admin.enter")} <Icon name="arrowRight" size={16} /></button>
      <p className="mt-3 text-2xs leading-relaxed text-ink-3">{t("admin.hint")}</p>
    </form>
  );
}

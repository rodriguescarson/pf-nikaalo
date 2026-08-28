"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useT } from "@/i18n/useT";
import { Icon } from "@/components/Icon";

/** Always-visible "you are signed in as X" bar on the journey, with a log out / switch. */
export function SignedInBar({ name, uanMasked }: { name: string; uanMasked: string }) {
  const t = useT();
  const router = useRouter();
  const [out, setOut] = useState(false);
  async function logout() {
    setOut(true);
    try { await fetch("/api/mock/session", { method: "DELETE" }); } catch { /* ignore */ }
    router.push("/");
    router.refresh();
  }
  return (
    <div className="no-print mx-auto mt-3 flex w-full max-w-[72rem] flex-wrap items-center gap-2 px-4">
      <div className="flex items-center gap-2 rounded-full bg-tick-fill/70 px-3 py-1.5 text-sm text-ink">
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-green text-white"><Icon name="user" size={14} /></span>
        <span>{t("journey.signedInAs")} <b className="font-semibold">{name}</b> · UAN {uanMasked}</span>
      </div>
      <button type="button" onClick={logout} disabled={out} className="tap ml-auto inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-ink-2 hover:bg-ink/5 hover:text-ink disabled:opacity-50">
        <Icon name="arrowLeft" size={14} /> {t("journey.logout")}
      </button>
    </div>
  );
}

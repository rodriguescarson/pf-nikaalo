import { cookies } from "next/headers";
import { getLang } from "@/lib/session";
import { makeT } from "@/i18n";
import { Page, PageTitle } from "@/components/Sheet";
import { listClaims, supabaseEnabled } from "@/lib/supabase";
import { OfficerConsole } from "./OfficerConsole";
import { OfficerLogin } from "./OfficerLogin";
export const dynamic = "force-dynamic";
export const metadata = { title: "Field officer console" };
export default async function OfficerPage() {
  const lang = await getLang();
  const t = makeT(lang);
  const authed = (await cookies()).get("pfn_officer")?.value === "1";
  const claims = authed ? await listClaims() : [];
  return (
    <Page>
      <PageTitle title={t("officer.title")} sub={t("officer.sub")} />
      {!supabaseEnabled ? (
        <p className="text-sm text-ink-2">{t("officer.disabled")}</p>
      ) : !authed ? (
        <OfficerLogin />
      ) : (
        <OfficerConsole claims={claims} />
      )}
    </Page>
  );
}

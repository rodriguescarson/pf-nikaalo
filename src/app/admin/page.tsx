import { cookies } from "next/headers";
import { getDemoOffsetDays, getLang, todayISO } from "@/lib/session";
import { makeT } from "@/i18n";
import { Page, PageTitle } from "@/components/Sheet";
import { DEMO_UANS, MEMBERS } from "@/mock/members";
import { runPreflight, serviceSummary } from "@/lib/rules";
import { listClaims, supabaseEnabled } from "@/lib/supabase";
import { AdminDashboard } from "./AdminDashboard";
import { AdminLogin } from "./AdminLogin";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin console" };

export default async function AdminPage() {
  const lang = await getLang();
  const t = makeT(lang);
  const authed = (await cookies()).get("pfn_admin")?.value === "1";
  if (!authed) {
    return (
      <Page>
        <PageTitle title={t("admin.title")} sub={t("admin.sub")} />
        <AdminLogin />
      </Page>
    );
  }
  const asOf = todayISO(await getDemoOffsetDays());
  const users = DEMO_UANS.map((uan) => {
    const m = MEMBERS[uan];
    const pf = runPreflight(m, "full_withdrawal", asOf);
    const svc = serviceSummary(m.employments, asOf);
    return {
      uan, name: m.name, active: m.uanActive, eNom: m.eNomination,
      aadhaar: m.aadhaar.verified, pan: m.pan.seeded && m.pan.verified, bankKyc: m.bank.kycStatus, last4: m.bank.accountLast4,
      employer: m.employments.at(-1)?.employer ?? "", years: svc.continuousYears,
      canSubmit: pf.canSubmit, risk: pf.rejectionRisk, blockers: pf.blockingCodes,
    };
  });
  const claims = await listClaims();
  return (
    <Page>
      <PageTitle title={t("admin.title")} sub={t("admin.sub")} />
      <AdminDashboard users={users} claims={claims} supabaseOn={supabaseEnabled} />
    </Page>
  );
}

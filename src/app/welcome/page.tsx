import Link from "next/link";
import { redirect } from "next/navigation";
import { getLang, getUan } from "@/lib/session";
import { makeT } from "@/i18n";
import { Page, PageTitle } from "@/components/Sheet";
import { Icon, type IconName } from "@/components/Icon";
import { Reveal } from "@/components/Motion";

export const metadata = { title: "Welcome to PF Nikaalo" };

const STEPS: { icon: IconName; key: "check" | "plain" | "honest" }[] = [
  { icon: "shield", key: "check" },
  { icon: "chat", key: "plain" },
  { icon: "info", key: "honest" },
];

export default async function Welcome() {
  const lang = await getLang();
  if (await getUan()) redirect("/start");
  const t = makeT(lang);
  return (
    <Page>
      <PageTitle title={t("welcome.title")} sub={t("welcome.sub")} />
      <ol className="grid gap-3 sm:grid-cols-3">
        {STEPS.map((s, i) => (
          <Reveal as="li" key={s.key} delay={80 * i} className="sheet flex flex-col p-5">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-lime text-ink">
              <Icon name={s.icon} size={20} />
            </span>
            <span className="t-num mt-4 text-sm text-ink-3">{String(i + 1).padStart(2, "0")}</span>
            <h2 className="t-head mt-1 text-lg text-ink">{t(`welcome.steps.${s.key}.title`)}</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-2">{t(`welcome.steps.${s.key}.body`)}</p>
          </Reveal>
        ))}
      </ol>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Link href="/login" className="btn-lime tap inline-flex items-center gap-2 rounded-full px-6 py-3.5 t-label text-base">
          {t("welcome.cta")} <Icon name="arrowRight" size={18} />
        </Link>
        <Link href="/how-it-works" className="tap inline-flex items-center gap-2 rounded-full px-4 py-3.5 t-label text-base text-ink hover:bg-ink/5">
          {t("welcome.secondary")}
        </Link>
      </div>
      <p className="mt-8 text-2xs leading-relaxed text-ink-3">{t("welcome.honest")}</p>
    </Page>
  );
}

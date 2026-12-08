"use client";
import Link from "next/link";
import MarketingNav, { Footer } from "@/components/MarketingNav";
import { Card, Badge } from "@/components/ui/primitives";
import { MessageSquareText, ShieldCheck, Search, Scale, BadgeCheck, FileText, ArrowRight } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import PublicRedirect from "@/components/PublicRedirect";
import { PUBLIC_SITE_HIDDEN } from "@/lib/site";

export default function HowItWorks() {
  const { t } = useLanguage();
  // Temporary (2026-12-08): public site hidden — redirect to the app.
  // Set PUBLIC_SITE_HIDDEN=false in lib/site.ts to unhide this page.
  if (PUBLIC_SITE_HIDDEN) return <PublicRedirect />;
  const STEPS = [
    { icon: MessageSquareText, n: 1, t: t("howItWorks.s1t"), b: t("howItWorks.s1b") },
    { icon: ShieldCheck, n: 2, t: t("howItWorks.s2t"), b: t("howItWorks.s2b") },
    { icon: Search, n: 3, t: t("howItWorks.s3t"), b: t("howItWorks.s3b") },
    { icon: Scale, n: 4, t: t("howItWorks.s4t"), b: t("howItWorks.s4b") },
    { icon: BadgeCheck, n: 5, t: t("howItWorks.s5t"), b: t("howItWorks.s5b") },
    { icon: FileText, n: 6, t: t("howItWorks.s6t"), b: t("howItWorks.s6b") },
  ];
  return (
    <div className="min-h-screen bg-white"><MarketingNav />
      <section className="border-b border-line bg-paper"><div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">{t("howItWorks.eyebrow")}</p>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink-900 sm:text-4xl">{t("howItWorks.title")}</h1>
        <p className="mt-5 text-lg leading-relaxed text-slate-600">{t("howItWorks.intro")}</p>
      </div></section>
      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-16">
        <ol className="relative space-y-6 border-s-2 border-line ps-8">
          {STEPS.map((s) => (
            <li key={s.n} className="relative">
              <span className="absolute -start-[45px] flex h-8 w-8 items-center justify-center rounded-full border-2 border-line bg-white text-brand"><s.icon className="h-4 w-4" /></span>
              <p className="text-xs font-semibold uppercase tracking-wide text-brand">{t("howItWorks.stepLabel", { n: s.n })}</p>
              <h2 className="mt-1 text-lg font-semibold text-slate-900">{s.t}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{s.b}</p>
            </li>
          ))}
        </ol>
        <div className="mt-12 flex flex-wrap gap-3">
          <Link href="/app/agents" className="inline-flex h-11 items-center gap-2 rounded-md bg-ink-900 px-5 text-sm font-medium text-white hover:bg-ink-800">{t("howItWorks.simCta")} <ArrowRight className="h-4 w-4 rtl:-scale-x-100" /></Link>
          <Link href="/app/ask" className="inline-flex h-11 items-center gap-2 rounded-md border border-line bg-white px-5 text-sm font-medium text-slate-800 hover:bg-slate-50">{t("howItWorks.askCta")}</Link>
        </div>
        <Card className="mt-10 bg-ink-900 p-6 text-white">
          <Badge tone="green">{t("howItWorks.demoBadge")}</Badge>
          <p className="mt-3 text-sm leading-relaxed text-slate-200">{t("howItWorks.demoBody")}</p>
        </Card>
      </section>
      <Footer />
    </div>
  );
}

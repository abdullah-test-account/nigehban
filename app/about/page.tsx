"use client";
import MarketingNav, { Footer } from "@/components/MarketingNav";
import { Card } from "@/components/ui/primitives";
import { Scale, ShieldCheck, BookOpen, Users } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import PublicRedirect from "@/components/PublicRedirect";
import { PUBLIC_SITE_HIDDEN } from "@/lib/site";

export default function About() {
  const { t } = useLanguage();
  // Temporary (2026-12-08): public site hidden — redirect to the app.
  // Set PUBLIC_SITE_HIDDEN=false in lib/site.ts to unhide this page.
  if (PUBLIC_SITE_HIDDEN) return <PublicRedirect />;
  const CARDS = [
    { icon: Scale, t: t("about.c1t"), b: t("about.c1b") },
    { icon: ShieldCheck, t: t("about.c2t"), b: t("about.c2b") },
    { icon: BookOpen, t: t("about.c3t"), b: t("about.c3b") },
  ];
  const WHO = [
    { t: t("about.who1t"), b: t("about.who1b") },
    { t: t("about.who2t"), b: t("about.who2b") },
    { t: t("about.who3t"), b: t("about.who3b") },
  ];
  return (
    <div className="min-h-screen bg-white"><MarketingNav />
      <section className="border-b border-line bg-paper"><div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">{t("about.eyebrow")}</p>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink-900 sm:text-4xl">{t("about.title")}</h1>
        <p className="mt-5 text-lg leading-relaxed text-slate-600">{t("about.intro")}</p>
      </div></section>
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CARDS.map((c) => (
            <Card key={c.t} className="p-6"><div className="flex h-11 w-11 items-center justify-center rounded-md bg-ink-900 text-white"><c.icon className="h-5 w-5" /></div><h3 className="mt-4 font-semibold text-slate-900">{c.t}</h3><p className="mt-2 text-sm leading-relaxed text-slate-600">{c.b}</p></Card>
          ))}
        </div>
        <div className="mt-12 grid gap-8 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-semibold text-ink-900 sm:text-3xl">{t("about.whoTitle")}</h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600">
              {WHO.map((w) => (
                <li key={w.t} className="flex gap-2.5"><Users className="mt-0.5 h-4 w-4 shrink-0 text-brand" /><span className="min-w-0 break-words"><strong className="text-slate-900">{w.t}</strong> — {w.b}</span></li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-2xl font-semibold text-ink-900 sm:text-3xl">{t("about.notTitle")}</h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600">{t("about.notBody")}</p>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}

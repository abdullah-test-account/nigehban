"use client";
import Link from "next/link";
import MarketingNav, { Footer } from "@/components/MarketingNav";
import { Card } from "@/components/ui/primitives";
import { Search, ShieldCheck, Bot, FileSearch, PenLine, BadgeCheck, BookOpen, Bookmark, History, ArrowRight } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import PublicRedirect from "@/components/PublicRedirect";
import { PUBLIC_SITE_HIDDEN } from "@/lib/site";

export default function Features() {
  const { t } = useLanguage();
  // Temporary (2026-12-08): public site hidden — redirect to the app.
  // Set PUBLIC_SITE_HIDDEN=false in lib/site.ts to unhide this page.
  if (PUBLIC_SITE_HIDDEN) return <PublicRedirect />;
  const GROUPS = [
    { title: t("features.g1t"), items: [
      { icon: Search, t: t("features.i1t"), b: t("features.i1b") },
      { icon: BookOpen, t: t("features.i2t"), b: t("features.i2b") },
      { icon: BadgeCheck, t: t("features.i3t"), b: t("features.i3b") },
    ]},
    { title: t("features.g2t"), items: [
      { icon: FileSearch, t: t("features.i4t"), b: t("features.i4b") },
      { icon: PenLine, t: t("features.i5t"), b: t("features.i5b") },
      { icon: History, t: t("features.i6t"), b: t("features.i6b") },
    ]},
    { title: t("features.g3t"), items: [
      { icon: ShieldCheck, t: t("features.i7t"), b: t("features.i7b") },
      { icon: Bot, t: t("features.i8t"), b: t("features.i8b") },
      { icon: Bookmark, t: t("features.i9t"), b: t("features.i9b") },
    ]},
  ];
  return (
    <div className="min-h-screen bg-white"><MarketingNav />
      <section className="border-b border-line bg-paper"><div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">{t("features.eyebrow")}</p>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink-900 sm:text-4xl">{t("features.title")}</h1>
        <p className="mt-5 text-lg leading-relaxed text-slate-600">{t("features.sub")}</p>
      </div></section>
      {GROUPS.map((g) => (
        <section key={g.title} className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16">
          <h2 className="text-2xl font-semibold text-ink-900">{g.title}</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {g.items.map((f) => (
              <Card key={f.t} className="p-6"><div className="flex h-11 w-11 items-center justify-center rounded-md bg-ink-900 text-white"><f.icon className="h-5 w-5" /></div><h3 className="mt-4 font-semibold text-slate-900">{f.t}</h3><p className="mt-2 text-sm leading-relaxed text-slate-600">{f.b}</p></Card>
            ))}
          </div>
        </section>
      ))}
      <section className="border-t border-line bg-paper"><div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-14 sm:px-6 sm:py-16 md:flex-row md:items-center">
        <div><h2 className="text-2xl font-semibold text-ink-900 sm:text-3xl">{t("features.ctaTitle")}</h2><p className="mt-1 text-slate-600">{t("features.ctaSub")}</p></div>
        <Link href="/app" className="inline-flex h-11 items-center gap-2 rounded-md bg-brand px-5 text-sm font-medium text-white hover:bg-brand-dark">{t("nav.openApp")} <ArrowRight className="h-4 w-4 rtl:-scale-x-100" /></Link>
      </div></section>
      <Footer />
    </div>
  );
}

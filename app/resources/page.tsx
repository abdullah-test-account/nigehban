"use client";
import Link from "next/link";
import { useState } from "react";
import MarketingNav, { Footer } from "@/components/MarketingNav";
import { Card, Badge, Input } from "@/components/ui/primitives";
import { Search, BookOpen, ArrowRight } from "lucide-react";
import { LIBRARY, LIBRARY_CATEGORIES } from "@/lib/data";
import { useLanguage } from "@/lib/i18n";
import PublicRedirect from "@/components/PublicRedirect";
import { PUBLIC_SITE_HIDDEN } from "@/lib/site";

export default function Resources() {
  const { t } = useLanguage();
  // Temporary (2026-12-08): public site hidden — redirect to the app.
  // Set PUBLIC_SITE_HIDDEN=false in lib/site.ts to unhide this page.
  if (PUBLIC_SITE_HIDDEN) return <PublicRedirect />;
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const filtered = LIBRARY.filter((d) => (cat === "All" || d.category === cat) && (d.title.toLowerCase().includes(q.toLowerCase()) || d.short.toLowerCase().includes(q.toLowerCase())));
  return (
    <div className="min-h-screen bg-white"><MarketingNav />
      <section className="border-b border-line bg-paper"><div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">{t("resources.eyebrow")}</p>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink-900 sm:text-4xl">{t("resources.title")}</h1>
        <p className="mt-5 text-lg leading-relaxed text-slate-600">{t("resources.intro")}</p>
      </div></section>
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1"><Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("resources.searchPlaceholder")} className="ps-9" aria-label={t("resources.searchAria")} /></div>
          <div className="flex flex-wrap gap-2">
            {LIBRARY_CATEGORIES.map((c) => (
              <button key={c} onClick={() => setCat(c)} className={`rounded-full border px-3 py-1.5 text-xs font-medium ${cat === c ? "border-ink-900 bg-ink-900 text-white" : "border-line bg-white text-slate-700 hover:bg-slate-50"}`}>{c === "All" ? t("common.all") : c}</button>
            ))}
          </div>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((d) => (
            <Card key={d.id} className="flex min-w-0 flex-col p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-brand-light text-brand"><BookOpen className="h-5 w-5" /></div>
                <Badge tone="slate">{d.year}</Badge>
              </div>
              <h3 className="mt-4 break-words font-semibold text-slate-900">{d.title}</h3>
              <p className="mt-1.5 flex-1 break-words text-sm leading-relaxed text-slate-600">{d.short}</p>
              <p className="mt-3 text-xs text-slate-500">{t("resources.meta", { category: d.category, count: d.sections.length, updated: d.updated })}</p>
              <Link href={`/app/library?category=${encodeURIComponent(d.category)}`} className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:text-brand-dark">{t("resources.readLink")} <ArrowRight className="h-4 w-4 rtl:-scale-x-100" /></Link>
            </Card>
          ))}
        </div>
        {filtered.length === 0 && <p className="py-12 text-center text-sm text-slate-500">{t("resources.noResults")}</p>}
        <p className="mt-8 text-xs text-slate-500">{t("resources.disclaimer")}</p>
      </section>
      <Footer />
    </div>
  );
}

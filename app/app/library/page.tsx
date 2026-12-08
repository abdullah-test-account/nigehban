"use client";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import AppShell from "@/components/AppShell";
import { Card, Badge, Input, EmptyState } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { LIBRARY, LIBRARY_CATEGORIES } from "@/lib/data";
import { load, save, KEYS, logActivity } from "@/lib/store";
import { BookOpen, Bookmark, Clock, X, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";

// LIBRARY_CATEGORIES come from lib/data.ts (English); map each value to a translation key.
const CAT_KEY: Record<string, string> = {
  All: "all",
  "Constitutional Law": "constitutional",
  "Criminal Law": "criminal",
  "Civil Law": "civil",
  "Family Law": "family",
  "Property Law": "property",
  Cybercrime: "cybercrime",
  "Consumer Protection": "consumer",
};

function LibraryInner() {
  const toast = useToast();
  const { t, locale } = useLanguage();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") || "");
  const [cat, setCat] = useState("All");
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const [detail, setDetail] = useState<string | null>(null);
  const [showBookmarkedOnly, setShowBookmarkedOnly] = useState(false);

  useEffect(() => { setBookmarks(load(KEYS.bookmarks, [])); setRecent(load("merahaq-recent-lib", [])); }, []);
  // Header searches land on this page with ?q= — keep the search box in sync
  // when the param changes (e.g. searching again while already here).
  useEffect(() => { setQ(params.get("q") || ""); }, [params]);
  useEffect(() => { save(KEYS.bookmarks, bookmarks); }, [bookmarks]);
  useEffect(() => { save("merahaq-recent-lib", recent); }, [recent]);

  const filtered = useMemo(() => LIBRARY.filter((d) =>
    (cat === "All" || d.category === cat) &&
    (!showBookmarkedOnly || bookmarks.includes(d.id)) &&
    (d.title.toLowerCase().includes(q.toLowerCase()) || d.short.toLowerCase().includes(q.toLowerCase()) || d.sections.some((s) => s.title.toLowerCase().includes(q.toLowerCase()) || s.no.toLowerCase().includes(q.toLowerCase())))
  ), [q, cat, bookmarks, showBookmarkedOnly]);

  const openDetail = (id: string) => {
    setDetail(id);
    setRecent((prev) => [id, ...prev.filter((x) => x !== id)].slice(0, 5));
  };
  const toggleBookmark = (id: string) => {
    setBookmarks((prev) => {
      if (prev.includes(id)) { toast(t("library.toastRemovedTitle"), t("library.toastRemovedBody"), "info"); return prev.filter((x) => x !== id); }
      const doc = LIBRARY.find((d) => d.id === id);
      if (doc) logActivity({ kind: "Document", title: doc.title, detail: "Law bookmarked in the Library" });
      toast(t("library.toastBookmarkedTitle"), t("library.toastBookmarkedBody")); return [...prev, id];
    });
  };
  const keySectionsLabel = (n: number) => n === 1 ? t("library.keySectionsOne", { n }) : t("library.keySections", { n });
  const doc = LIBRARY.find((d) => d.id === detail) || null;
  const actTitle = (id: string, enTitle: string) => locale === "ur" ? `${t(`library.act.${id}.title`)} (${enTitle})` : enTitle;

  return (
    <AppShell title={t("library.title")} subtitle={t("library.subtitle")}>
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1"><Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("library.searchPlaceholder")} className="min-h-11 ps-9" aria-label={t("library.searchAria")} /></div>
            <label className="flex items-center gap-2 text-sm text-slate-600"><input type="checkbox" checked={showBookmarkedOnly} onChange={(e) => setShowBookmarkedOnly(e.target.checked)} className="h-4 w-4 accent-emerald-700" /> {t("library.bookmarkedOnly")}</label>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {LIBRARY_CATEGORIES.map((c) => (
              <button key={c} onClick={() => setCat(c)} className={cn("min-h-10 rounded-full border px-3 py-1.5 text-xs font-medium", cat === c ? "border-ink-900 bg-ink-900 text-white" : "border-line bg-white text-slate-700 hover:bg-slate-50")}>{t(`library.cat.${CAT_KEY[c]}`)}</button>
            ))}
          </div>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((d) => (
              <Card key={d.id} className="flex flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-brand-light text-brand"><BookOpen className="h-5 w-5" /></div>
                  <div className="flex shrink-0 items-center gap-1">
                    <Badge tone="slate">{t("library.yearBadge", { year: d.year })}</Badge>
                    <button onClick={() => toggleBookmark(d.id)} aria-label={bookmarks.includes(d.id) ? t("library.bookmarkAriaRemove") : t("library.bookmarkAriaAdd")} className={cn("flex min-h-11 min-w-11 items-center justify-center rounded-md p-1.5", bookmarks.includes(d.id) ? "text-brand" : "text-slate-400 hover:text-slate-700")}><Bookmark className={cn("h-4 w-4", bookmarks.includes(d.id) && "fill-current")} /></button>
                  </div>
                </div>
                <h3 className="mt-3 break-words font-semibold text-slate-900">{actTitle(d.id, d.title)}</h3>
                <p className="mt-1 flex-1 break-words text-sm leading-relaxed text-slate-600">{t(`library.act.${d.id}.short`)}</p>
                <p className="mt-3 text-xs text-slate-500">{t(`library.cat.${CAT_KEY[d.category]}`)} · {keySectionsLabel(d.sections.length)} · {d.updated}</p>
                <button onClick={() => openDetail(d.id)} className="mt-3 inline-flex min-h-11 items-center text-start text-sm font-medium text-brand hover:text-brand-dark">{t("library.readSections")}</button>
              </Card>
            ))}
          </div>
          {filtered.length === 0 && <Card className="mt-5"><EmptyState icon={<BookOpen className="h-6 w-6" />} title={t("library.emptyTitle")} body={t("library.emptyBody")} /></Card>}
        </div>

        <div className="min-w-0 space-y-5">
          <Card>
            <div className="border-b border-line px-5 py-4"><h3 className="text-[15px] font-semibold text-slate-900">{t("library.recentTitle")}</h3></div>
            <div className="divide-y divide-slate-100">
              {recent.length === 0 && <p className="px-5 py-5 text-sm text-slate-500">{t("library.recentEmpty")}</p>}
              {recent.map((id) => {
                const d = LIBRARY.find((x) => x.id === id)!;
                return (
                  <button key={id} onClick={() => openDetail(id)} className="flex w-full items-center gap-3 px-5 py-3 text-start hover:bg-slate-50">
                    <Clock className="h-4 w-4 shrink-0 text-slate-400" />
                    <span className="min-w-0"><span className="block truncate text-sm font-medium text-slate-900">{actTitle(d.id, d.title)}</span><span className="block text-xs text-slate-500">{t(`library.cat.${CAT_KEY[d.category]}`)}</span></span>
                  </button>
                );
              })}
            </div>
          </Card>
          <Card className="bg-ink-900 p-5 text-white">
            <h3 className="text-sm font-semibold">{t("library.aboutTitle")}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{t("library.aboutBody")}</p>
          </Card>
        </div>
      </div>

      {doc && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={`${doc.title} details`}>
          <div className="absolute inset-0 bg-ink-950/50" onClick={() => setDetail(null)} />
          <aside className="relative w-full max-w-xl overflow-y-auto bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex gap-2"><Badge tone="navy">{t(`library.cat.${CAT_KEY[doc.category]}`)}</Badge><Badge tone="slate">{t("library.yearBadge", { year: doc.year })}</Badge></div>
                <h2 className="mt-3 text-xl font-semibold text-slate-900">{actTitle(doc.id, doc.title)}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{t(`library.act.${doc.id}.short`)}</p>
              </div>
              <button onClick={() => setDetail(null)} aria-label={t("common.close")} className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-md p-1.5 text-slate-500 hover:bg-slate-100"><X className="h-5 w-5" /></button>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <button onClick={() => toggleBookmark(doc.id)} className={cn("inline-flex min-h-11 items-center gap-1.5 rounded-md border px-3 py-2 text-sm font-medium", bookmarks.includes(doc.id) ? "border-brand bg-brand-light text-brand" : "border-line text-slate-700 hover:bg-slate-50")}><Bookmark className={cn("h-4 w-4", bookmarks.includes(doc.id) && "fill-current")} /> {bookmarks.includes(doc.id) ? t("library.bookmarked") : t("library.bookmark")}</button>
              <a href={`/app/ask?q=${encodeURIComponent(doc.title)}`} className="inline-flex min-h-11 items-center rounded-md bg-brand px-3 py-2 text-sm font-medium text-white hover:bg-brand-dark">{t("library.askAbout")}</a>
            </div>
            <h3 className="mt-7 text-sm font-semibold uppercase tracking-wide text-slate-500">{t("library.drawerSections")}</h3>
            {locale === "ur" && <p className="mt-3 rounded-md bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-600">{t("library.drawerSectionNote")}</p>}
            <div className="mt-3 space-y-4">
              {doc.sections.map((s) => (
                <div key={s.no} className="rounded-md border border-line p-4">
                  <p className="text-sm font-semibold text-slate-900">{s.no} — {s.title}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{s.text}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 rounded-md bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">{t("library.drawerNote", { updated: doc.updated })}</p>
          </aside>
        </div>
      )}
    </AppShell>
  );
}

export default function LibraryPage() {
  const { t } = useLanguage();
  return <Suspense fallback={<AppShell title={t("library.title")} subtitle={t("library.subtitle")}><div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-hidden="true">{[0, 1, 2, 3, 4, 5].map((i) => (<div key={i} className="rounded-lg border border-line bg-white p-5"><div className="skeleton h-10 w-10 rounded-md" /><div className="skeleton mt-3 h-4 w-3/4 rounded" /><div className="skeleton mt-2 h-3 w-full rounded" /><div className="skeleton mt-2 h-3 w-2/3 rounded" /></div>))}</div><p className="mt-4 text-sm text-slate-500">{t("common.loading")}</p></AppShell>}><LibraryInner /></Suspense>;
}

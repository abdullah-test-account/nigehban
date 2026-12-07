"use client";
import { useEffect, useMemo, useState } from "react";
import AppShell from "@/components/AppShell";
import { Card, Badge, Input, EmptyState, Button } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { SEED_ACTIVITY } from "@/lib/data";
import { load, save, KEYS } from "@/lib/store";
import { MessageSquareText, FileSearch, ShieldCheck, PenLine, BadgeCheck, Search, History as HistoryIcon } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

const ICONS: Record<string, typeof MessageSquareText> = { Question: MessageSquareText, Document: FileSearch, Security: ShieldCheck, Draft: PenLine, Verification: BadgeCheck };

// Activity kinds come from stored data (English); map each to a translation key.
const KIND_KEY: Record<string, string> = {
  Question: "question",
  Document: "document",
  Security: "security",
  Draft: "draft",
  Verification: "verification",
};

export default function HistoryPage() {
  const toast = useToast();
  const { t } = useLanguage();
  const [items, setItems] = useState(SEED_ACTIVITY);
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("All");
  const [sortDesc, setSortDesc] = useState(true);

  useEffect(() => { setItems(load(KEYS.activity, SEED_ACTIVITY)); }, []);

  const kinds = useMemo(() => ["All", ...Array.from(new Set(items.map((i) => i.kind)))], [items]);
  const filtered = useMemo(() => {
    const f = items.filter((i) => (kind === "All" || i.kind === kind) && (i.title.toLowerCase().includes(q.toLowerCase()) || i.detail.toLowerCase().includes(q.toLowerCase())));
    return sortDesc ? f : [...f].reverse();
  }, [items, q, kind, sortDesc]);

  const clear = () => {
    if (!confirm(t("history.confirmClear"))) return;
    setItems([]); save(KEYS.activity, []);
    toast(t("history.toastClearedTitle"), t("history.toastClearedBody"), "info");
  };

  return (
    <AppShell title={t("history.title")} subtitle={t("history.subtitle")}>
      <Card>
        <div className="flex flex-col gap-3 border-b border-line px-5 py-4 md:flex-row md:items-center">
          <div className="relative flex-1"><Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("history.searchPlaceholder")} className="min-h-11 ps-9" aria-label={t("history.searchAria")} /></div>
          <div className="flex flex-wrap items-center gap-2">
            <select value={kind} onChange={(e) => setKind(e.target.value)} aria-label={t("history.filterAria")} className="h-11 rounded-md border border-line bg-white px-3 text-sm">
              {kinds.map((k) => <option key={k} value={k}>{k === "All" ? t("common.all") : t(`history.kind.${KIND_KEY[k] ?? "question"}`)}</option>)}
            </select>
            <Button variant="outline" size="sm" className="min-h-11" onClick={() => setSortDesc(!sortDesc)}>{sortDesc ? t("history.newest") : t("history.oldest")}</Button>
            <Button variant="outline" size="sm" className="min-h-11" onClick={clear}>{t("history.clearHistory")}</Button>
          </div>
        </div>
        {filtered.length === 0 ? (
          <EmptyState icon={<HistoryIcon className="h-6 w-6" />} title={t("history.emptyTitle")} body={t("history.emptyBody")} />
        ) : (
          <ol className="relative ms-5 space-y-0 border-s border-line py-2">
            {filtered.map((a) => {
              const Icon = ICONS[a.kind] || HistoryIcon;
              return (
                <li key={a.id} className="relative py-3 ps-6 pe-5">
                  <span className="absolute -start-[13px] top-4 flex h-6 w-6 items-center justify-center rounded-full border border-line bg-white text-brand"><Icon className="h-3.5 w-3.5" /></span>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="break-words text-sm font-semibold text-slate-900">{a.title}</p>
                    <Badge tone="slate">{t(`history.kind.${KIND_KEY[a.kind] ?? "question"}`)}</Badge>
                    <span className="ms-auto shrink-0 text-xs text-slate-400">{a.time}</span>
                  </div>
                  <p className="mt-0.5 break-words text-sm text-slate-600">{a.detail}</p>
                </li>
              );
            })}
          </ol>
        )}
      </Card>
    </AppShell>
  );
}

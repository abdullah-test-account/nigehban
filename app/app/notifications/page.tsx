"use client";
import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { Card, Badge, Button, EmptyState } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { SEED_NOTIFICATIONS } from "@/lib/data";
import { load, save, KEYS } from "@/lib/store";
import type { NotificationItem } from "@/lib/types";
import { Bell, ShieldCheck, FileText, PenLine, Info, CheckCheck, Trash2, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";

const KIND_ICON: Record<string, typeof Bell> = { security: ShieldCheck, document: FileText, draft: PenLine, system: Info };

// Filter values stay English internally; display labels are translated.
const FILTERS = ["All", "Unread", "Security", "Document", "Draft", "System"] as const;
const FILTER_KEY: Record<string, string> = {
  All: "all",
  Unread: "unread",
  Security: "security",
  Document: "document",
  Draft: "draft",
  System: "system",
};

export default function NotificationsPage() {
  const toast = useToast();
  const { t } = useLanguage();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [filter, setFilter] = useState("All");
  const [confirmingClear, setConfirmingClear] = useState(false);

  // Deep link for each notification kind, so it opens the relevant page.
  const linkFor = (n: NotificationItem) => {
    if (n.kind === "security") return "/app/security";
    if (n.kind === "document") return "/app/documents";
    if (n.kind === "draft") return "/app/saved";
    if (/verif/i.test(n.title)) return "/app/verify";
    if (/resource|librar/i.test(n.title + n.body)) return "/app/library";
    return "/app";
  };

  useEffect(() => { setItems(load(KEYS.notifications, SEED_NOTIFICATIONS)); }, []);
  useEffect(() => { save(KEYS.notifications, items); }, [items]);

  const filtered = items.filter((n) => filter === "All" || (filter === "Unread" ? !n.read : n.kind === filter.toLowerCase()));
  const unread = items.filter((n) => !n.read).length;

  const markAll = () => { setItems(items.map((n) => ({ ...n, read: true }))); toast(t("notifications.toastMarkedTitle")); };
  const markOne = (id: string) => setItems(items.map((n) => (n.id === id ? { ...n, read: true } : n)));
  const remove = (id: string) => { setItems(items.filter((n) => n.id !== id)); toast(t("notifications.toastDeletedTitle"), undefined, "info"); };
  const clearAll = () => { setItems([]); setConfirmingClear(false); toast(t("notifications.toastClearedTitle"), t("notifications.toastClearedBody"), "info"); };

  return (
    <AppShell title={t("nav.notifications")} subtitle={t("notifications.subtitle", { unread })}>
      <Card>
        <div className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-4">
          {FILTERS.map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={cn("min-h-10 rounded-full border px-3 py-1.5 text-xs font-medium", filter === f ? "border-ink-900 bg-ink-900 text-white" : "border-line bg-white text-slate-700 hover:bg-slate-50")}>{t(`notifications.filter.${FILTER_KEY[f]}`)}</button>
          ))}
          <div className="ms-auto flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" className="min-h-11" onClick={markAll}><CheckCheck className="h-3.5 w-3.5" /> {t("notifications.markAllRead")}</Button>
            {confirmingClear ? (
              <span className="flex flex-wrap items-center gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-1.5">
                <span className="text-xs font-medium text-red-800">{t("notifications.confirmClear")}</span>
                <Button variant="danger" size="sm" className="min-h-11" onClick={clearAll}>{t("notifications.confirmClearYes")}</Button>
                <Button variant="ghost" size="sm" className="min-h-11" onClick={() => setConfirmingClear(false)}>{t("common.cancel")}</Button>
              </span>
            ) : (
              <Button variant="outline" size="sm" className="min-h-11" onClick={() => setConfirmingClear(true)}><Trash2 className="h-3.5 w-3.5" /> {t("notifications.clearAll")}</Button>
            )}
          </div>
        </div>
        {filtered.length === 0 ? (
          <EmptyState icon={<Bell className="h-6 w-6" />} title={t("notifications.emptyTitle")} body={t("notifications.emptyBody")} />
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((n) => {
              const Icon = KIND_ICON[n.kind] || Bell;
              return (
                <div key={n.id} className={cn("flex gap-4 px-5 py-4", !n.read && "bg-brand-light/30")}>
                  <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-md", n.kind === "security" ? "bg-red-50 text-red-600" : "bg-brand-light text-brand")}><Icon className="h-5 w-5" /></span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1"><p className="break-words text-sm font-semibold text-slate-900">{n.title}</p>{!n.read && <span className="h-2 w-2 shrink-0 rounded-full bg-brand" title={t("notifications.unreadTitle")} />}<Badge tone="slate">{t(`notifications.kind.${n.kind}`)}</Badge></div>
                    <p className="mt-0.5 break-words text-sm leading-relaxed text-slate-600">{n.body}</p>
                    <p className="mt-1 text-xs text-slate-500">{n.time}</p>
                    <a href={linkFor(n)} onClick={() => markOne(n.id)} className="mt-1.5 inline-flex min-h-11 items-center gap-1 text-sm font-medium text-brand hover:text-brand-dark">{t("notifications.viewAction")} <ArrowUpRight className="h-3.5 w-3.5" /></a>
                  </div>
                  <div className="flex shrink-0 items-start gap-1">
                    {!n.read && <button onClick={() => markOne(n.id)} className="min-h-11 rounded-md px-2 py-1 text-xs font-medium text-brand hover:bg-brand-light">{t("notifications.markRead")}</button>}
                    <button onClick={() => remove(n.id)} className="flex min-h-11 min-w-11 items-center justify-center rounded-md p-2 text-slate-500 hover:bg-red-50 hover:text-red-600" aria-label={t("notifications.deleteAria")}><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </AppShell>
  );
}

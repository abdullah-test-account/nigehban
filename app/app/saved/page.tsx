"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import AppShell from "@/components/AppShell";
import { Card, CardHeader, Badge, Button, EmptyState } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { MOCK_ANSWERS, LIBRARY, SAMPLE_DOCS } from "@/lib/data";
import { load, save, KEYS } from "@/lib/store";
import { copyText } from "@/lib/utils";
import { Bookmark, MessageSquareText, BookOpen, FileText, Trash2, Copy, Download } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

export default function SavedPage() {
  const toast = useToast();
  const { t } = useLanguage();
  const [savedAnswers, setSavedAnswers] = useState<string[]>([]);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [savedDocs, setSavedDocs] = useState<string[]>([]);
  const [drafts, setDrafts] = useState<{ id: string; type: string; title: string; createdAt: string; content: string }[]>([]);

  useEffect(() => {
    setSavedAnswers(load(KEYS.savedAnswers, []));
    setBookmarks(load(KEYS.bookmarks, []));
    setSavedDocs(load("merahaq-saved-docs", []));
    setDrafts(load(KEYS.drafts, []));
  }, []);
  useEffect(() => save(KEYS.savedAnswers, savedAnswers), [savedAnswers]);
  useEffect(() => save(KEYS.bookmarks, bookmarks), [bookmarks]);
  useEffect(() => save("merahaq-saved-docs", savedDocs), [savedDocs]);
  useEffect(() => save(KEYS.drafts, drafts), [drafts]);

  const answers = MOCK_ANSWERS.filter((a) => savedAnswers.includes(a.id));
  const books = LIBRARY.filter((d) => bookmarks.includes(d.id));
  // Saved documents are stored as ids only; show the document's real name
  // when it is a known sample doc, and fall back to the raw id for uploads.
  const docName = (id: string) => SAMPLE_DOCS.find((d) => d.id === id)?.name ?? id;
  const isEmpty = answers.length === 0 && books.length === 0 && savedDocs.length === 0 && drafts.length === 0;
  const countLabel = (n: number, oneKey: string, manyKey: string) => n === 1 ? t(oneKey, { n }) : t(manyKey, { n });

  return (
    <AppShell title={t("saved.title")} subtitle={t("saved.subtitle")}>
      {isEmpty ? (
        <Card><EmptyState icon={<Bookmark className="h-6 w-6" />} title={t("saved.emptyTitle")} body={t("saved.emptyBody")} action={<Link href="/app/ask"><Button className="min-h-11">{t("saved.askButton")}</Button></Link>} /></Card>
      ) : (
        <div className="space-y-6">
          {answers.length > 0 && (
            <Card>
              <CardHeader title={t("saved.answersTitle")} sub={countLabel(answers.length, "saved.oneAnswer", "saved.manyAnswers")} />
              <div className="divide-y divide-slate-100">
                {answers.map((a) => (
                  <div key={a.id} className="px-5 py-4">
                    <div className="flex items-start gap-3">
                      <MessageSquareText className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-slate-900">{a.question}</p>
                        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-slate-600">{a.direct}</p>
                        <p className="mt-1.5 text-xs text-slate-500">{a.provisions[0].act} · {a.provisions[0].section} · {t("saved.sources", { n: a.sources.length })}</p>
                      </div>
                      <div className="flex shrink-0 gap-1">
                        <button onClick={() => copyText(a.direct).then(() => toast(t("saved.toastCopiedTitle"), t("saved.toastCopiedBody")))} className="flex min-h-11 min-w-11 items-center justify-center rounded-md p-2 text-slate-500 hover:bg-slate-100" aria-label={t("saved.copyAnswerAria")}><Copy className="h-4 w-4" /></button>
                        <button onClick={() => { setSavedAnswers(savedAnswers.filter((x) => x !== a.id)); toast(t("saved.toastRemovedAnswerTitle"), t("saved.toastRemovedAnswerBody"), "info"); }} className="flex min-h-11 min-w-11 items-center justify-center rounded-md p-2 text-red-500 hover:bg-red-50" aria-label={t("saved.removeAnswerAria")}><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
          {books.length > 0 && (
            <Card>
              <CardHeader title={t("saved.booksTitle")} sub={countLabel(books.length, "saved.oneDocument", "saved.manyDocuments")} />
              <div className="divide-y divide-slate-100">
                {books.map((d) => (
                  <div key={d.id} className="flex flex-wrap items-center gap-3 px-5 py-3.5">
                    <BookOpen className="h-4 w-4 shrink-0 text-ink-700" />
                    <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-slate-900">{d.title}</p><p className="truncate text-xs text-slate-500">{d.category} · {d.year}</p></div>
                    <Badge tone="slate" className="shrink-0">{t("library.keySections", { n: d.sections.length })}</Badge>
                    <Link href="/app/library" className="inline-flex min-h-11 shrink-0 items-center text-sm font-medium text-brand hover:text-brand-dark">{t("saved.openLink")}</Link>
                    <button onClick={() => setBookmarks(bookmarks.filter((x) => x !== d.id))} className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-md p-2 text-red-500 hover:bg-red-50" aria-label={t("saved.removeBookmarkAria")}><Trash2 className="h-4 w-4" /></button>
                  </div>
                ))}
              </div>
            </Card>
          )}
          {drafts.length > 0 && (
            <Card>
              <CardHeader title={t("saved.draftsTitle")} sub={countLabel(drafts.length, "saved.oneDraft", "saved.manyDrafts")} />
              <div className="divide-y divide-slate-100">
                {drafts.map((d) => (
                  <div key={d.id} className="flex flex-wrap items-center gap-3 px-5 py-3.5">
                    <FileText className="h-4 w-4 shrink-0 text-ink-700" />
                    <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-slate-900">{d.title}</p><p className="truncate text-xs text-slate-500">{d.type} · {d.createdAt}</p></div>
                    <button onClick={() => { const blob = new Blob([d.content], { type: "text/plain;charset=utf-8" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = `${d.type.replace(/\s+/g, "-").toLowerCase()}.txt`; a.click(); URL.revokeObjectURL(url); toast(t("saved.toastDraftDownloadedTitle"), t("saved.toastDraftDownloadedBody")); }} className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-md p-2 text-slate-500 hover:bg-slate-100" aria-label={t("saved.downloadDraftAria")}><Download className="h-4 w-4" /></button>
                    <button onClick={() => { setDrafts(drafts.filter((x) => x.id !== d.id)); toast(t("saved.toastDraftDeletedTitle"), t("saved.toastDraftDeletedBody"), "info"); }} className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-md p-2 text-red-500 hover:bg-red-50" aria-label={t("saved.deleteDraftAria")}><Trash2 className="h-4 w-4" /></button>
                  </div>
                ))}
              </div>
            </Card>
          )}
          {savedDocs.length > 0 && (
            <Card>
              <CardHeader title={t("saved.docsTitle")} sub={countLabel(savedDocs.length, "saved.oneDocument", "saved.manyDocuments")} />
              <div className="divide-y divide-slate-100">
                {savedDocs.map((id) => (
                  <div key={id} className="flex flex-wrap items-center gap-3 px-5 py-3.5">
                    <FileText className="h-4 w-4 shrink-0 text-ink-700" />
                    <p className="min-w-0 flex-1 truncate text-sm font-medium text-slate-900">{docName(id)}</p>
                    <Link href="/app/documents" className="inline-flex min-h-11 shrink-0 items-center text-sm font-medium text-brand hover:text-brand-dark">{t("saved.openLink")}</Link>
                    <button onClick={() => setSavedDocs(savedDocs.filter((x) => x !== id))} className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-md p-2 text-red-500 hover:bg-red-50" aria-label={t("saved.removeDocAria")}><Trash2 className="h-4 w-4" /></button>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}
    </AppShell>
  );
}

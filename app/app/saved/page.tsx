"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import AppShell from "@/components/AppShell";
import { Card, CardHeader, Badge, Button, EmptyState } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { MOCK_ANSWERS, LIBRARY, SAMPLE_DOCS } from "@/lib/data";
import { findAnswer, genericAnswer } from "@/lib/mock";
import type { Conversation, MockAnswer } from "@/lib/types";
import { load, save, KEYS, logActivity } from "@/lib/store";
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
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [docNameMap, setDocNameMap] = useState<Record<string, string>>({});

  useEffect(() => {
    setSavedAnswers(load(KEYS.savedAnswers, []));
    setBookmarks(load(KEYS.bookmarks, []));
    setSavedDocs(load("nigehban-saved-docs", []));
    setDrafts(load(KEYS.drafts, []));
    setConversations(load(KEYS.conversations, []));
    setDocNameMap(load("nigehban-saved-doc-names", {}));
  }, []);
  useEffect(() => save(KEYS.savedAnswers, savedAnswers), [savedAnswers]);
  useEffect(() => save(KEYS.bookmarks, bookmarks), [bookmarks]);
  useEffect(() => save("nigehban-saved-docs", savedDocs), [savedDocs]);
  useEffect(() => save(KEYS.drafts, drafts), [drafts]);

  const answers = MOCK_ANSWERS.filter((a) => savedAnswers.includes(a.id));
  const books = LIBRARY.filter((d) => bookmarks.includes(d.id));
  // Saved documents are stored as ids only; show the document's real name
  // when it is a known sample doc or a stored upload name: never a raw id.
  const docName = (id: string) => SAMPLE_DOCS.find((d) => d.id === id)?.name ?? docNameMap[id] ?? t("saved.uploadedDocName");
  // Generic saved answers (ids starting generic-) were silently dropped
  // because they are not in MOCK_ANSWERS. Rebuild them from the Ask
  // conversation that holds the question; if that is gone, show a generic
  // card instead of dropping the item.
  const questionFor = (answerId: string) => {
    for (const c of conversations) {
      const m = c.messages.find((msg) => msg.answerId === answerId);
      if (m) return { question: m.text, convId: c.id };
    }
    return null;
  };
  const genericAnswers: { answer: MockAnswer; convId: string | null }[] = savedAnswers
    .filter((id) => !MOCK_ANSWERS.some((a) => a.id === id))
    .map((id): { answer: MockAnswer; convId: string | null } | null => {
      const found = questionFor(id);
      if (!found) return null;
      const q = found.question;
      const matched = findAnswer(q);
      if (matched) return { answer: matched, convId: found.convId };
      const g = genericAnswer(q);
      return {
        answer: {
          id, question: q, direct: g.direct, explanation: g.explanation,
          // Honest generic: no provisions/sources, the generic answer has
          // no checked citations (see Ask C3 fix). Never re-attach Art. 10-A here.
          provisions: [],
          sources: [],
          considerations: [], nextSteps: [], urduDirect: "", urduExplanation: "",
        },
        convId: found.convId,
      };
    })
    .filter((x): x is { answer: MockAnswer; convId: string | null } => x !== null);
  const genericMissing: string[] = savedAnswers.filter((id) => !MOCK_ANSWERS.some((a) => a.id === id) && !questionFor(id));
  const allAnswersCount = answers.length + genericAnswers.length + genericMissing.length;
  const convFor = (answerId: string) => questionFor(answerId)?.convId ?? null;
  const askHref = (answerId: string) => { const c = convFor(answerId); return c ? `/app/ask?conv=${c}` : "/app/ask"; };
  const removeAnswer = (id: string) => { setSavedAnswers(savedAnswers.filter((x) => x !== id)); logActivity({ kind: "Question", title: "Saved answer removed", detail: "Answer removed from Saved Items" }); toast(t("saved.toastRemovedAnswerTitle"), t("saved.toastRemovedAnswerBody"), "info"); };
  const isEmpty = allAnswersCount === 0 && books.length === 0 && savedDocs.length === 0 && drafts.length === 0;
  const countLabel = (n: number, oneKey: string, manyKey: string) => n === 1 ? t(oneKey, { n }) : t(manyKey, { n });

  return (
    <AppShell title={t("saved.title")} subtitle={t("saved.subtitle")}>
      {isEmpty ? (
        <Card><EmptyState icon={<Bookmark className="h-6 w-6" />} title={t("saved.emptyTitle")} body={t("saved.emptyBody")} action={<Link href="/app/ask"><Button className="min-h-11">{t("saved.askButton")}</Button></Link>} /></Card>
      ) : (
        <div className="space-y-6">
          {allAnswersCount > 0 && (
            <Card>
              <CardHeader title={t("saved.answersTitle")} sub={countLabel(allAnswersCount, "saved.oneAnswer", "saved.manyAnswers")} />
              <div className="divide-y divide-slate-100">
                {answers.map((a) => (
                  <div key={a.id} className="px-5 py-4">
                    <div className="flex items-start gap-3">
                      <MessageSquareText className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-slate-900">{a.question}</p>
                        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-slate-600">{a.direct}</p>
                        <p className="mt-1.5 text-xs text-slate-500">{a.provisions[0].act} · {a.provisions[0].section} · {t("saved.sources", { n: a.sources.length })}</p>
                        <Link href={askHref(a.id)} className="mt-1.5 inline-flex min-h-11 items-center text-sm font-medium text-brand hover:text-brand-dark">{t("saved.openInAsk")}</Link>
                      </div>
                      <div className="flex shrink-0 gap-1">
                        <button onClick={() => copyText(a.direct).then(() => toast(t("saved.toastCopiedTitle"), t("saved.toastCopiedBody")))} className="flex min-h-11 min-w-11 items-center justify-center rounded-md p-2 text-slate-500 hover:bg-slate-100" aria-label={t("saved.copyAnswerAria")}><Copy className="h-4 w-4" /></button>
                        <button onClick={() => removeAnswer(a.id)} className="flex min-h-11 min-w-11 items-center justify-center rounded-md p-2 text-red-500 hover:bg-red-50" aria-label={t("saved.removeAnswerAria")}><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </div>
                  </div>
                ))}
                {genericAnswers.map(({ answer: a, convId }) => (
                  <div key={a.id} className="px-5 py-4">
                    <div className="flex items-start gap-3">
                      <MessageSquareText className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-slate-900">{a.question}</p>
                        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-slate-600">{a.direct}</p>
                        <p className="mt-1.5 text-xs text-slate-500">{a.provisions[0].act} · {a.provisions[0].section} · {t("saved.sources", { n: a.sources.length })}</p>
                        <Link href={convId ? `/app/ask?conv=${convId}` : "/app/ask"} className="mt-1.5 inline-flex min-h-11 items-center text-sm font-medium text-brand hover:text-brand-dark">{t("saved.openInAsk")}</Link>
                      </div>
                      <div className="flex shrink-0 gap-1">
                        <button onClick={() => copyText(a.direct).then(() => toast(t("saved.toastCopiedTitle"), t("saved.toastCopiedBody")))} className="flex min-h-11 min-w-11 items-center justify-center rounded-md p-2 text-slate-500 hover:bg-slate-100" aria-label={t("saved.copyAnswerAria")}><Copy className="h-4 w-4" /></button>
                        <button onClick={() => removeAnswer(a.id)} className="flex min-h-11 min-w-11 items-center justify-center rounded-md p-2 text-red-500 hover:bg-red-50" aria-label={t("saved.removeAnswerAria")}><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </div>
                  </div>
                ))}
                {genericMissing.map((id) => (
                  <div key={id} className="px-5 py-4">
                    <div className="flex items-start gap-3">
                      <MessageSquareText className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-slate-900">{t("saved.genericAnswerTitle")}</p>
                        <p className="mt-1 text-sm leading-relaxed text-slate-600">{t("saved.genericAnswerBody")}</p>
                        <Link href="/app/ask" className="mt-1.5 inline-flex min-h-11 items-center text-sm font-medium text-brand hover:text-brand-dark">{t("saved.openInAsk")}</Link>
                      </div>
                      <div className="flex shrink-0 gap-1">
                        <button onClick={() => removeAnswer(id)} className="flex min-h-11 min-w-11 items-center justify-center rounded-md p-2 text-red-500 hover:bg-red-50" aria-label={t("saved.removeAnswerAria")}><Trash2 className="h-4 w-4" /></button>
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
                    <Badge tone="slate" className="shrink-0">{d.sections.length === 1 ? t("library.keySectionsOne", { n: d.sections.length }) : t("library.keySections", { n: d.sections.length })}</Badge>
                    <Link href="/app/library" className="inline-flex min-h-11 shrink-0 items-center text-sm font-medium text-brand hover:text-brand-dark">{t("saved.openLink")}</Link>
                    <button onClick={() => { setBookmarks(bookmarks.filter((x) => x !== d.id)); logActivity({ kind: "Document", title: d.title, detail: "Bookmark removed from Saved Items" }); }} className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-md p-2 text-red-500 hover:bg-red-50" aria-label={t("saved.removeBookmarkAria")}><Trash2 className="h-4 w-4" /></button>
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
                    <button onClick={() => { setDrafts(drafts.filter((x) => x.id !== d.id)); logActivity({ kind: "Draft", title: d.title, detail: "Draft deleted from Saved Items" }); toast(t("saved.toastDraftDeletedTitle"), t("saved.toastDraftDeletedBody"), "info"); }} className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-md p-2 text-red-500 hover:bg-red-50" aria-label={t("saved.deleteDraftAria")}><Trash2 className="h-4 w-4" /></button>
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
                    <button onClick={() => { setSavedDocs(savedDocs.filter((x) => x !== id)); logActivity({ kind: "Document", title: docName(id), detail: "Document removed from Saved Items" }); }} className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-md p-2 text-red-500 hover:bg-red-50" aria-label={t("saved.removeDocAria")}><Trash2 className="h-4 w-4" /></button>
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

"use client";
import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { Card, CardHeader, Badge, Button, Input, Textarea } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { downloadFile, load, save, KEYS, fmtDate, logActivity } from "@/lib/store";
import { copyText } from "@/lib/utils";
import { FileText, PenLine, Eye, Copy, Download, CheckCircle2, ChevronLeft, ChevronRight, Scale, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";

interface Template { id: string; name: string; desc: string; forum: string; fields: { key: string; label: string; placeholder: string; type?: "text" | "date" | "textarea"; required?: boolean }[]; }
const TEMPLATES: Template[] = [
  { id: "consumer", name: "Consumer Complaint", desc: "Complaint to the District Consumer Court for a defective product or deficient service.", forum: "District Consumer Court", fields: [
    { key: "name", label: "Your full name", placeholder: "Ayesha Khan", required: true },
    { key: "cnic", label: "CNIC number", placeholder: "35202-1234567-1" },
    { key: "address", label: "Your address", placeholder: "House 12, Street 4, Gulberg III, Lahore", required: true },
    { key: "seller", label: "Seller / business name", placeholder: "City Electronics, Hall Road, Lahore", required: true },
    { key: "product", label: "Product or service", placeholder: "Dawlance refrigerator, model INV-14", required: true },
    { key: "amount", label: "Amount paid (Rs.)", placeholder: "185,000", required: true },
    { key: "date", label: "Date of purchase", placeholder: "2026-11-10", type: "date", required: true },
    { key: "facts", label: "What happened", placeholder: "Describe the defect, when it appeared, and what the seller said when you complained.", type: "textarea", required: true },
  ]},
  { id: "legal-notice", name: "Legal Notice: Cheque Dishonour", desc: "Notice under Section 489-F PPC demanding payment within 15 days.", forum: "Served before filing a 489-F complaint", fields: [
    { key: "name", label: "Your full name", placeholder: "Usman Traders", required: true },
    { key: "address", label: "Your address", placeholder: "Shop 4, Akbari Mandi, Lahore", required: true },
    { key: "recipient", label: "Recipient name", placeholder: "Al-Noor Enterprises", required: true },
    { key: "recipientAddress", label: "Recipient address", placeholder: "Office 9, Brandreth Road, Lahore", required: true },
    { key: "amount", label: "Cheque amount (Rs.)", placeholder: "450,000", required: true },
    { key: "chequeNo", label: "Cheque number", placeholder: "00451237", required: true },
    { key: "chequeDate", label: "Cheque date", placeholder: "2026-11-10", type: "date", required: true },
    { key: "bank", label: "Bank name", placeholder: "Habib Bank Ltd", required: true },
    { key: "facts", label: "Underlying transaction", placeholder: "Goods supplied on credit against invoice no. …", type: "textarea", required: true },
  ]},
  { id: "police", name: "Police Complaint Draft", desc: "Written complaint to the SHO for registration of an FIR.", forum: "Police station (SHO)", fields: [
    { key: "name", label: "Your full name", placeholder: "Bilal Hussain", required: true },
    { key: "cnic", label: "CNIC number", placeholder: "35202-1234567-1" },
    { key: "address", label: "Your address", placeholder: "House 7, Model Town, Lahore", required: true },
    { key: "accused", label: "Accused person(s)", placeholder: "Name(s) if known, otherwise 'unknown persons'", required: true },
    { key: "date", label: "Date of incident", placeholder: "2026-12-01", type: "date", required: true },
    { key: "place", label: "Place of incident", placeholder: "Near Liberty Market, Gulberg, Lahore", required: true },
    { key: "facts", label: "Facts of the incident", placeholder: "Describe what happened, in order, with times and what was taken or damaged.", type: "textarea", required: true },
  ]},
  { id: "complaint", name: "Legal Complaint (General)", desc: "General complaint to a public authority or department.", forum: "Concerned authority", fields: [
    { key: "name", label: "Your full name", placeholder: "Sara Malik", required: true },
    { key: "address", label: "Your address", placeholder: "Flat 3, Clifton Block 2, Karachi", required: true },
    { key: "authority", label: "Authority addressed to", placeholder: "Director General, LDA", required: true },
    { key: "subject", label: "Subject", placeholder: "Illegal construction on plot no. …", required: true },
    { key: "date", label: "Date of incident", placeholder: "2026-11-20", type: "date" },
    { key: "facts", label: "Facts of the complaint", placeholder: "Describe the matter clearly and chronologically.", type: "textarea", required: true },
  ]},
  { id: "application", name: "Application to Authority", desc: "Formal application for a certificate, licence or official action.", forum: "Concerned authority", fields: [
    { key: "name", label: "Applicant full name", placeholder: "Hassan Ali", required: true },
    { key: "cnic", label: "CNIC number", placeholder: "35202-1234567-1" },
    { key: "address", label: "Applicant address", placeholder: "House 21, DHA Phase 5, Lahore", required: true },
    { key: "authority", label: "Authority addressed to", placeholder: "Assistant Commissioner, Lahore", required: true },
    { key: "subject", label: "Subject of application", placeholder: "Issuance of domicile certificate", required: true },
    { key: "facts", label: "Details and grounds", placeholder: "State the facts and the relief you are seeking.", type: "textarea", required: true },
  ]},
  { id: "rent-notice", name: "Rent / Tenancy Notice", desc: "Notice to a landlord or tenant under the Punjab Rented Premises Act, 2009.", forum: "Served before Rent Tribunal proceedings", fields: [
    { key: "name", label: "Your full name", placeholder: "Ahmed Raza", required: true },
    { key: "address", label: "Your address", placeholder: "House 9, Gulberg III, Lahore", required: true },
    { key: "recipient", label: "Recipient name", placeholder: "Bilal Hussain", required: true },
    { key: "property", label: "Property address", placeholder: "House 9, Street 2, Gulberg III, Lahore", required: true },
    { key: "amount", label: "Monthly rent (Rs.)", placeholder: "85,000", required: true },
    { key: "facts", label: "Grounds for the notice", placeholder: "e.g. non-payment of rent for two months despite reminders.", type: "textarea", required: true },
  ]},
];

function buildDocument(t: Template, v: Record<string, string>): string {
  const today = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const L = (k: string) => v[k] || "________";
  const header = `IN THE ${t.forum.toUpperCase()}\n\n${t.name.toUpperCase()}\n\n${L("name")}\n${L("address")}\nCNIC: ${L("cnic") || "________"}\n\nVERSUS\n\n${L("recipient") || L("seller") || L("accused") || L("authority") || "Respondent"}\n${L("recipientAddress") || ""}\n\nDated: ${today}\n\n`;
  const bodies: Record<string, string> = {
    consumer: `Respected Sir/Madam,\n\nThe complainant respectfully submits as under:\n\n1. That the complainant purchased ${L("product")} from ${L("seller")} on ${L("date")} for a sum of Rs. ${L("amount")}.\n\n2. That the facts of the matter are as follows: ${L("facts")}\n\n3. That the complainant approached the respondent for a refund/replacement, but the respondent refused to entertain the complaint, in violation of the Punjab Consumer Protection Act, 2005.\n\n4. That the complainant is entitled to a refund of Rs. ${L("amount")} along with compensation for the loss suffered.\n\nPRAYER\nIt is therefore most respectfully prayed that this Honourable Court may be pleased to direct the respondent to refund the amount of Rs. ${L("amount")} and to award compensation and costs as deemed just.\n\n\n${L("name")}\nComplainant`,
    "legal-notice": `LEGAL NOTICE UNDER SECTION 489-F, PAKISTAN PENAL CODE, 1860\n\nDear Sir/Madam,\n\nI, ${L("name")}, ${L("address")}, am sending you this notice about a cheque you issued to me:\n\n1. You issued cheque No. ${L("chequeNo")} dated ${L("chequeDate")}, drawn on ${L("bank")}, for Rs. ${L("amount")}, for the following: ${L("facts")}\n\n2. The cheque was dishonoured when I presented it, because there were not enough funds in the account.\n\n3. Please pay Rs. ${L("amount")} within fifteen (15) days of receiving this notice. If you do not pay, I may start criminal proceedings under Section 489-F PPC and a civil case to recover the money, and I will ask the court to order you to pay the costs as well.\n\n\n${L("name")}`,
    police: `To,\nThe Station House Officer,\nPolice Station ________, ${L("place")}\n\nSubject: Application for registration of FIR\n\nRespected Sir,\n\nI, ${L("name")}, CNIC ${L("cnic")}, resident of ${L("address")}, respectfully state as under:\n\n1. That on ${L("date")}, at ${L("place")}, the following incident occurred: ${L("facts")}\n\n2. That the accused person(s) involved are: ${L("accused")}.\n\n3. That the above facts disclose the commission of a cognizable offence. It is therefore requested that an FIR under Section 154 CrPC may kindly be registered and investigation commenced.\n\n\n${L("name")}\nComplainant`,
    complaint: `To,\n${L("authority")}\n\nSubject: ${L("subject")}\n\nRespected Sir/Madam,\n\nI, ${L("name")}, resident of ${L("address")}, respectfully submit as under:\n\n${L("facts")}\n\nIt is therefore requested that appropriate action may kindly be taken in the matter and the undersigned informed of the outcome.\n\n\n${L("name")}\nComplainant`,
    application: `To,\n${L("authority")}\n\nSubject: ${L("subject")}\n\nRespected Sir/Madam,\n\nI, ${L("name")}, CNIC ${L("cnic")}, resident of ${L("address")}, respectfully submit as under:\n\n${L("facts")}\n\nIt is therefore requested that the needful may kindly be done at the earliest.\n\n\n${L("name")}\nApplicant`,
    "rent-notice": `LEGAL NOTICE UNDER THE PUNJAB RENTED PREMISES ACT, 2009\n\nDear ${L("recipient")},\n\nThis notice is served on behalf of ${L("name")}, ${L("address")}, in respect of the premises at ${L("property")}, let out at a monthly rent of Rs. ${L("amount")}.\n\n${L("facts")}\n\nYou are hereby called upon to remedy the above within fifteen (15) days of receipt of this notice, failing which proceedings shall be initiated before the Rent Tribunal, at your cost and consequence.\n\n\n${L("name")}`,
  };
  return header + "-".repeat(50) + "\n\n" + (bodies[t.id] || bodies.complaint) + `\n\n\n[Draft generated by Nigehban: demonstration only. Have a qualified lawyer review before use.]`;
}

// Side panel shown next to the form (step 1) and review (step 2) so the page
// uses the full content width instead of a single max-w-3xl column with the
// right half empty. Reuses already-translated strings only.
function GenerateSide({ template, values }: { template: Template; values: Record<string, string> }) {
  const { t } = useLanguage();
  const filled = template.fields.filter((f) => values[f.key]?.trim()).length;
  const total = template.fields.length;
  const pct = total ? Math.round((filled / total) * 100) : 0;
  return (
    <div className="space-y-5 lg:col-span-2">
      <Card>
        <CardHeader title={template.name} sub={`${t("generate.forumLabel")} ${t(`generate.tpl.${template.id}.forum`)}.`} />
        <div className="space-y-3 px-5 py-4">
          <p className="text-sm text-slate-600">{t("generate.fieldsCount", { n: total })}</p>
          <div>
            <div className="flex items-center justify-between text-xs text-slate-500"><span>{filled} / {total}</span><span>{pct}%</span></div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-brand transition-all" style={{ width: `${pct}%` }} /></div>
          </div>
          <p className="rounded-md bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-600">{t("generate.forumHint")}</p>
        </div>
      </Card>
      <Card>
        <CardHeader title={t("generate.nextTitle")} />
        <ol className="list-decimal space-y-2 px-8 py-4 text-sm leading-relaxed text-slate-700">
          <li>{t("generate.next1")}</li>
          <li>{t("generate.next2")}</li>
          <li>{t("generate.next3")}</li>
          <li>{t("generate.next4")}</li>
        </ol>
      </Card>
    </div>
  );
}

export default function GeneratePage() {
  const toast = useToast();
  const { t, locale } = useLanguage();
  const [templateId, setTemplateId] = useState<string | null>(null);
  const [step, setStep] = useState(0); // 0 select, 1 form, 2 review, 3 result
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [doc, setDoc] = useState("");
  const [editing, setEditing] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [draftId, setDraftId] = useState<string | null>(null);
  const [restored, setRestored] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const template = TEMPLATES.find((x) => x.id === templateId) || null;

  // Persist the wizard form (template, step, field values) to local storage
  // on every change, so leaving the page loses nothing. Kept under its own
  // key: KEYS.drafts holds finished drafts shown in Saved, and mixing the
  // in-progress form into that list would corrupt it.
  const FORM_KEY = "nigehban-generate-form";
  useEffect(() => {
    const saved = load<{ templateId: string | null; step: number; values: Record<string, string> } | null>(FORM_KEY, null);
    if (saved && (saved.templateId || Object.keys(saved.values || {}).length > 0)) {
      setTemplateId(saved.templateId);
      // The finished draft text itself is not persisted; returning to step 3
      // would show an empty draft, so restore to Review (step 2) instead:
      // all field values are intact and Generate is one click away.
      setStep(saved.step === 3 ? 2 : saved.step || 0); setValues(saved.values || {});
      if (saved.step > 0) setRestored(true);
    }
    setHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { if (hydrated) save(FORM_KEY, { templateId, step, values }); }, [templateId, step, values, hydrated]);

  // Per-template field overrides (amount/date/facts labels differ per template);
  // fall back to the shared field translation when no override exists.
  const fieldText = (tplId: string, key: string, kind: "label" | "placeholder") => {
    const specific = `generate.tpl.${tplId}.field.${key}.${kind}`;
    const v = t(specific);
    return v === specific ? t(`generate.field.${key}.${kind}`) : v;
  };
  const tplName = (tpl: Template) => locale === "ur" ? `${t(`generate.tpl.${tpl.id}.name`)} (${tpl.name})` : tpl.name;

  const validate = () => {
    if (!template) return false;
    const errs: Record<string, string> = {};
    template.fields.forEach((f) => { if (f.required && !values[f.key]?.trim()) errs[f.key] = t("generate.required", { field: fieldText(template.id, f.key, "label") }); });
    if (values.cnic && !/^\d{5}-\d{7}-\d$/.test(values.cnic)) errs.cnic = t("generate.cnicError");
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const generate = () => {
    if (!template) return;
    setGenerating(true);
    setTimeout(() => {
      const text = buildDocument(template, values);
      setDoc(text);
      const id = `draft-${Date.now()}`;
      setDraftId(id);
      const drafts = load<{ id: string; type: string; title: string; createdAt: string; content: string }[]>(KEYS.drafts, []);
      save(KEYS.drafts, [{ id, type: template.name, title: `${template.name}: ${values.name || "Untitled"}`, createdAt: fmtDate(new Date()), content: text }, ...drafts]);
      logActivity({ kind: "Draft", title: `${template.name}: ${values.name || "Untitled"}`, detail: "Draft generated" });
      setStep(3); setGenerating(false);
      toast(t("generate.toastGeneratedTitle"), t("generate.toastGeneratedBody", { name: template.name }));
    }, 900);
  };

  // "Save edits" really saves: the edited text replaces the stored draft.
  const saveEdits = () => {
    if (!draftId) { setEditing(false); return; }
    const drafts = load<{ id: string; type: string; title: string; createdAt: string; content: string }[]>(KEYS.drafts, []);
    save(KEYS.drafts, drafts.map((d) => (d.id === draftId ? { ...d, content: doc } : d)));
    setEditing(false);
    logActivity({ kind: "Draft", title: template?.name || "Draft", detail: "Draft edits saved" });
    toast(t("generate.editsSavedTitle"), t("generate.editsSavedBody"));
  };

  const startFresh = () => { setStep(0); setTemplateId(null); setDoc(""); setValues({}); setDraftId(null); setEditing(false); setRestored(false); save(FORM_KEY, { templateId: null, step: 0, values: {} }); };

  const set = (k: string, val: string) => {
    setValues((p) => ({ ...p, [k]: val }));
    // Clear that field's error as soon as the user starts fixing it, so a
    // corrected CNIC (or required field) does not stay flagged until submit.
    setErrors((p) => { if (!p[k]) return p; const n = { ...p }; delete n[k]; return n; });
  };

  return (
    <AppShell title={t("generate.title")} subtitle={t("generate.subtitle")}>
      {/* Stepper: 5 steps: Choose type → Enter details → Review → Generate → Edit/Download */}
      {(() => { const displayStep = step === 3 ? (generating ? 3 : 4) : step; return (
      <ol className="mb-6 flex w-full items-center text-xs font-medium">
        {[0, 1, 2, 3, 4].map((i) => (
          <li key={i} className="flex min-w-0 flex-1 items-center gap-2" aria-current={displayStep === i ? "step" : undefined}>
            <span className={cn("flex h-6 w-6 shrink-0 items-center justify-center rounded-full", displayStep >= i ? "bg-brand text-white" : "bg-slate-200 text-slate-500")}>{displayStep > i ? <CheckCircle2 className="h-3.5 w-3.5" /> : i + 1}</span>
            <span className={cn("min-w-0 truncate", displayStep === i ? "text-slate-900" : "text-slate-500")}>{t(`generate.step${i}`)}</span>
            {i < 4 && <span className="mx-2 h-px min-w-4 flex-1 bg-slate-300 dark:bg-slate-600" aria-hidden="true" />}
          </li>
        ))}
      </ol>
      ); })()}
      {restored && step > 0 && step < 3 && <p className="mb-4 rounded-md bg-brand-light px-4 py-2 text-sm text-brand" role="status">{t("generate.formRestored")}</p>}

      {step === 0 && (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {TEMPLATES.map((x) => (
            <Card key={x.id} className="flex flex-col p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-md bg-ink-900 text-white"><FileText className="h-5 w-5" /></div>
              <h3 className="mt-4 font-semibold text-slate-900">{tplName(x)}</h3>
              <p className="mt-1.5 flex-1 text-sm leading-relaxed text-slate-600">{t(`generate.tpl.${x.id}.desc`)}</p>
              <p className="mt-3 text-xs text-slate-500">{t("generate.forumLabel")} {t(`generate.tpl.${x.id}.forum`)} · {t("generate.fieldsCount", { n: x.fields.length })}</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">{t("generate.forumHint")}</p>
              <Button className="mt-4 min-h-11" onClick={() => { if (x.id !== templateId) { setValues({}); setErrors({}); } setTemplateId(x.id); setStep(1); setRestored(false); }}>{t("generate.useTemplate")}</Button>
            </Card>
          ))}
        </div>
      )}

      {step === 1 && template && (
        <div className="grid items-start gap-5 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader title={tplName(template)} sub={`${t(`generate.tpl.${template.id}.desc`)} ${t("generate.forumLabel")} ${t(`generate.tpl.${template.id}.forum`)}.`} action={<Badge tone="navy">{t("generate.stepOf", { step: 2, total: 5 })}</Badge>} />
          <div className="space-y-4 px-5 py-5">
            <p className="rounded-md bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-600">{t("generate.forumHint")}</p>
            {template.fields.map((f) => (
              <div key={f.key}>
                <label htmlFor={`g-${f.key}`} className="mb-1.5 block text-sm font-medium text-slate-700">{fieldText(template.id, f.key, "label")}{f.required && <span className="text-red-600"> *</span>}</label>
                {f.type === "textarea" ? (
                  <Textarea id={`g-${f.key}`} rows={4} value={values[f.key] || ""} onChange={(e) => set(f.key, e.target.value)} placeholder={fieldText(template.id, f.key, "placeholder")} />
                ) : (
                  <Input id={`g-${f.key}`} type={f.type === "date" ? "date" : "text"} inputMode={f.key === "cnic" ? "numeric" : undefined} maxLength={f.key === "cnic" ? 15 : undefined} value={values[f.key] || ""} onChange={(e) => set(f.key, e.target.value)} placeholder={fieldText(template.id, f.key, "placeholder")} />
                )}
                {errors[f.key] && <p className="mt-1 text-xs text-red-600">{errors[f.key]}</p>}
                {f.key === "cnic" && <p className="mt-1 text-xs leading-relaxed text-slate-500">{t("generate.cnicHint")}</p>}
              </div>
            ))}
            <div className="flex flex-wrap gap-2 pt-2">
              <Button variant="outline" className="min-h-11" onClick={() => { setStep(0); setTemplateId(null); }}><ChevronLeft className="h-4 w-4 rtl:rotate-180" /> {t("generate.changeTemplate")}</Button>
              <Button onClick={() => { if (validate()) setStep(2); }} className="ms-auto min-h-11">{t("generate.reviewDetails")} <ChevronRight className="h-4 w-4 rtl:rotate-180" /></Button>
            </div>
          </div>
        </Card>
        <GenerateSide template={template} values={values} />
        </div>
      )}

      {step === 2 && template && (
        <div className="grid items-start gap-5 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader title={t("generate.reviewTitle")} sub={t("generate.reviewSub")} action={<Badge tone="navy">{t("generate.stepOf", { step: 3, total: 5 })}</Badge>} />
          <div className="px-5 py-5">
            <dl className="divide-y divide-slate-100 rounded-md border border-line">
              {template.fields.map((f) => (
                <div key={f.key} className="flex flex-col gap-1 px-4 py-3 text-sm sm:flex-row sm:gap-4">
                  <dt className="shrink-0 text-slate-500 sm:w-44">{fieldText(template.id, f.key, "label")}</dt>
                  <dd className="min-w-0 break-words font-medium text-slate-900">{values[f.key] || <span className="text-slate-500">{t("generate.notProvided")}</span>}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button variant="outline" className="min-h-11" onClick={() => setStep(1)}><ChevronLeft className="h-4 w-4 rtl:rotate-180" /> {t("generate.editDetails")}</Button>
              <Button onClick={generate} disabled={generating} className="ms-auto min-h-11">{generating ? t("generate.generating") : t("generate.generateDraft")} <PenLine className="h-4 w-4" /></Button>
            </div>
          </div>
        </Card>
        <GenerateSide template={template} values={values} />
        </div>
      )}

      {step === 3 && template && (
        <div className="grid gap-5 lg:grid-cols-3">
          <Card className="min-w-0 lg:col-span-2">
            <CardHeader title={t("generate.draftTitle")} sub={`${tplName(template)} · ${t(`generate.tpl.${template.id}.forum`)}`} action={<Badge tone="green"><CheckCircle2 className="h-3 w-3" /> {t("generate.draftReady")}</Badge>} />
            <div className="px-5 py-5">
              <p className="mb-4 flex items-start gap-2 rounded-md bg-amber-50 p-3.5 text-xs font-medium leading-relaxed text-amber-900"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {t("generate.reviewBanner")}</p>
              {locale === "ur" && <p className="mb-4 rounded-md bg-slate-50 px-4 py-2.5 text-xs leading-relaxed text-slate-600">{t("generate.draftNote")}</p>}
              {editing ? (
                <Textarea rows={22} value={doc} onChange={(e) => setDoc(e.target.value)} className="font-mono text-[13px] leading-relaxed" aria-label={t("generate.editDocument")} />
              ) : (
                <pre className="whitespace-pre-wrap rounded-md border border-line bg-slate-50 p-5 font-serif text-sm leading-relaxed text-slate-800" dir="ltr">{doc}</pre>
              )}
              <p className="mt-4 flex items-start gap-2 rounded-md bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-900"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {t("generate.disclaimer")}</p>
            </div>
          </Card>
          <div className="space-y-5">
            <Card>
              <CardHeader title={t("generate.actions")} />
              <div className="space-y-2 px-5 py-4">
                <Button className="min-h-11 w-full" variant="outline" onClick={() => { setStep(1); setEditing(false); }}><ChevronLeft className="h-4 w-4 rtl:rotate-180" /> {t("generate.backToEdit")}</Button>
                <Button className="min-h-11 w-full" variant={editing ? "primary" : "outline"} onClick={() => { if (editing) saveEdits(); else setEditing(true); }}>
                  <PenLine className="h-4 w-4" /> {editing ? t("generate.saveEdits") : t("generate.editDocument")}
                </Button>
                <Button className="min-h-11 w-full" variant="outline" onClick={() => copyText(doc).then(() => toast(t("generate.draftCopiedTitle"), t("generate.draftCopiedBody")))}><Copy className="h-4 w-4" /> {t("generate.copyText")}</Button>
                <Button className="min-h-11 w-full" variant="outline" onClick={() => { downloadFile(`${template.id}-draft.txt`, doc); toast(t("generate.downloadedTitle"), t("generate.downloadedTxtBody")); }}><Download className="h-4 w-4" /> {t("generate.downloadTxt")}</Button>
              </div>
            </Card>
            <Card>
              <CardHeader title={t("generate.nextTitle")} />
              <ol className="list-decimal space-y-2 px-8 py-4 text-sm leading-relaxed text-slate-700">
                <li>{t("generate.next1")}</li>
                <li>{t("generate.next2")}</li>
                <li>{t("generate.next3")}</li>
                <li>{t("generate.next4")}</li>
              </ol>
              <div className="border-t border-line px-5 py-4">
                <Button variant="ghost" size="sm" className="min-h-11" onClick={startFresh}>{t("generate.another")}</Button>
              </div>
            </Card>
            <Card className="bg-ink-900 p-5 text-white">
              <p className="flex items-center gap-2 text-sm font-semibold"><Scale className="h-4 w-4" /> {t("generate.draftSavedTitle")}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{t("generate.draftSavedBody")}</p>
              <a href="/app/saved" className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-white underline">{t("generate.viewSaved")} <Eye className="h-3.5 w-3.5" /></a>
            </Card>
          </div>
        </div>
      )}
    </AppShell>
  );
}

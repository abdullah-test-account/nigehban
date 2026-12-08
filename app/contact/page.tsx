"use client";
import { useState } from "react";
import MarketingNav, { Footer } from "@/components/MarketingNav";
import { Card, Input, Textarea, Button } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { Mail, MapPin, Clock, CheckCircle2 } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import PublicRedirect from "@/components/PublicRedirect";
import { PUBLIC_SITE_HIDDEN } from "@/lib/site";

export default function Contact() {
  const { t } = useLanguage();
  // Temporary (2026-12-08): public site hidden — redirect to the app.
  // Set PUBLIC_SITE_HIDDEN=false in lib/site.ts to unhide this page.
  if (PUBLIC_SITE_HIDDEN) return <PublicRedirect />;
  const toast = useToast();
  const [form, setForm] = useState({ name: "", email: "", topic: "General question", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const TOPICS = [
    { value: "General question", label: t("contact.topicGeneral") },
    { value: "Correction to legal content", label: t("contact.topicCorrection") },
    { value: "Account & access", label: t("contact.topicAccount") },
    { value: "Security report", label: t("contact.topicSecurity") },
    { value: "Feature request", label: t("contact.topicFeature") },
  ];
  const INFO = [
    { icon: Mail, t: t("contact.emailTitle"), b: t("contact.emailBody") },
    { icon: MapPin, t: t("contact.officeTitle"), b: t("contact.officeBody") },
    { icon: Clock, t: t("contact.hoursTitle"), b: t("contact.hoursBody") },
  ];
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (form.name.trim().length < 2) errs.name = t("contact.errName");
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = t("contact.errEmail");
    if (form.message.trim().length < 10) errs.message = t("contact.errMessage");
    setErrors(errs);
    if (Object.keys(errs).length) return;
    toast(t("contact.toastTitle"), t("contact.toastBody"));
    setForm({ name: "", email: "", topic: "General question", message: "" });
    setSent(true);
  };
  return (
    <div className="min-h-screen bg-white"><MarketingNav />
      <section className="border-b border-line bg-paper"><div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">{t("contact.eyebrow")}</p>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink-900 sm:text-4xl">{t("contact.title")}</h1>
        <p className="mt-5 text-lg leading-relaxed text-slate-600">{t("contact.intro")}</p>
      </div></section>
      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 sm:py-16 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-2">
          {INFO.map((c) => (
            <Card key={c.t} className="flex gap-4 p-5"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-brand-light text-brand"><c.icon className="h-5 w-5" /></div><div className="min-w-0 break-words"><h3 className="text-sm font-semibold text-slate-900">{c.t}</h3><p className="mt-0.5 text-sm text-slate-600">{c.b}</p></div></Card>
          ))}
          <Card className="bg-ink-900 p-5 text-white"><h3 className="text-sm font-semibold">{t("contact.urgentTitle")}</h3><p className="mt-1.5 text-sm leading-relaxed text-slate-300">{t("contact.urgentBody")}</p></Card>
        </div>
        <Card className="p-6 lg:col-span-3">
          <h2 className="text-lg font-semibold text-slate-900">{t("contact.formTitle")}</h2>
          {sent ? (
            <div className="mt-5 flex flex-col items-start gap-3 rounded-md border border-emerald-200 bg-emerald-50 p-5" role="status">
              <p className="flex items-center gap-2 text-sm font-semibold text-emerald-800"><CheckCircle2 className="h-5 w-5 shrink-0" /> {t("contact.toastTitle")}</p>
              <p className="text-sm leading-relaxed text-slate-600">{t("contact.toastBody")}</p>
              <Button type="button" variant="outline" onClick={() => { setSent(false); setErrors({}); }}>{t("contact.sendAnother")}</Button>
            </div>
          ) : (
          <form onSubmit={submit} className="mt-5 space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label htmlFor="c-name" className="mb-1.5 block text-sm font-medium text-slate-700">{t("contact.nameLabel")}</label><Input id="c-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={t("contact.namePlaceholder")} />{errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}</div>
              <div><label htmlFor="c-email" className="mb-1.5 block text-sm font-medium text-slate-700">{t("contact.emailLabel")}</label><Input id="c-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder={t("contact.emailPlaceholder")} />{errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}</div>
            </div>
            <div><label htmlFor="c-topic" className="mb-1.5 block text-sm font-medium text-slate-700">{t("contact.topicLabel")}</label>
              <select id="c-topic" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} className="h-11 w-full rounded-md border border-line bg-white px-3 text-sm">
                {TOPICS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select></div>
            <div><label htmlFor="c-msg" className="mb-1.5 block text-sm font-medium text-slate-700">{t("contact.messageLabel")}</label><Textarea id="c-msg" rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder={t("contact.messagePlaceholder")} />{errors.message && <p className="mt-1 text-xs text-red-600">{errors.message}</p>}</div>
            <Button type="submit" size="lg" className="w-full sm:w-auto">{t("contact.submit")}</Button>
          </form>
          )}
        </Card>
      </section>
      <Footer />
    </div>
  );
}

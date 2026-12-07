"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Input, Button } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { save, KEYS } from "@/lib/store";
import { ShieldCheck } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

export default function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const router = useRouter();
  const toast = useToast();
  const { t } = useLanguage();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const isUp = mode === "sign-up";
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (isUp && form.name.trim().length < 2) errs.name = t("auth.nameError");
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = t("auth.emailError");
    if (form.password.length < 8) errs.password = t("auth.passwordError");
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    setTimeout(() => {
      save(KEYS.user, { name: isUp ? form.name : form.email.split("@")[0].replace(/[._]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()), email: form.email, signedInAt: new Date().toISOString() });
      toast(isUp ? t("auth.accountCreated") : t("auth.welcomeBack"), t("auth.signedInBody"));
      router.push("/app");
    }, 700);
  };
  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      {isUp && (
        <div><label htmlFor="a-name" className="mb-1.5 block text-sm font-medium text-slate-700">{t("auth.fullName")}</label>
          <Input id="a-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={t("auth.namePlaceholder")} autoComplete="name" />
          {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}</div>
      )}
      <div><label htmlFor="a-email" className="mb-1.5 block text-sm font-medium text-slate-700">{t("auth.email")}</label>
        <Input id="a-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder={t("auth.emailPlaceholder")} autoComplete="email" />
        {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}</div>
      <div><label htmlFor="a-pass" className="mb-1.5 block text-sm font-medium text-slate-700">{t("auth.password")}</label>
        <Input id="a-pass" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder={t("auth.passwordPlaceholder")} autoComplete={isUp ? "new-password" : "current-password"} />
        {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password}</p>}</div>
      {!isUp && (
        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 text-slate-600"><input type="checkbox" defaultChecked className="h-4 w-4 accent-emerald-700" /> {t("auth.rememberMe")}</label>
          <button type="button" onClick={() => toast(t("auth.resetTitle"), t("auth.resetBody"), "info")} className="font-medium text-brand hover:text-brand-dark">{t("auth.forgotPassword")}</button>
        </div>
      )}
      <Button type="submit" size="lg" className="w-full" disabled={busy}>{busy ? t("auth.wait") : isUp ? t("auth.createAccountBtn") : t("nav.signIn")}</Button>
      <p className="flex items-start gap-2 rounded-md bg-brand-light p-3 text-xs leading-relaxed text-slate-700"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand" /> {t("auth.demoNote")}</p>
      <p className="text-center text-sm text-slate-600">
        {isUp ? <>{t("auth.alreadyHave")} <Link href="/auth/sign-in" className="font-medium text-brand hover:text-brand-dark">{t("nav.signIn")}</Link></> : <>{t("auth.newTo")} <Link href="/auth/sign-up" className="font-medium text-brand hover:text-brand-dark">{t("nav.signUp")}</Link></>}
      </p>
    </form>
  );
}

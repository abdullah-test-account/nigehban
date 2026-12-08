"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Input, Button } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { save, KEYS } from "@/lib/store";
import { ShieldCheck, Eye, EyeOff } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

const REMEMBER_EMAIL_KEY = "nigehban-remembered-email";
const REMEMBER_FLAG_KEY = "nigehban-remember-me";

export default function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const router = useRouter();
  const toast = useToast();
  const { t } = useLanguage();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [remember, setRemember] = useState(true);
  const isUp = mode === "sign-up";
  // "Remember me" is real: when on, the email is stored locally and prefilled
  // next visit; when off, nothing is remembered. Loaded after mount so the
  // server render and first client paint agree.
  useEffect(() => {
    try {
      const remembered = localStorage.getItem(REMEMBER_FLAG_KEY) === "1";
      const email = localStorage.getItem(REMEMBER_EMAIL_KEY) || "";
      setRemember(remembered);
      if (remembered && email) setForm((f) => ({ ...f, email }));
    } catch { /* storage unavailable: demo still works */ }
  }, []);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (isUp && form.name.trim().length < 2) errs.name = t("auth.nameError");
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = t("auth.emailError");
    if (form.password.length < 8) errs.password = t("auth.passwordError");
    if (isUp && form.confirm !== form.password) errs.confirm = t("authUx.passwordMismatch");
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      if (remember) { localStorage.setItem(REMEMBER_FLAG_KEY, "1"); localStorage.setItem(REMEMBER_EMAIL_KEY, form.email); }
      else { localStorage.removeItem(REMEMBER_FLAG_KEY); localStorage.removeItem(REMEMBER_EMAIL_KEY); }
    } catch { /* storage unavailable: demo still works */ }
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
        <div className="relative">
          <Input id="a-pass" type={showPw ? "text" : "password"} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder={t("auth.passwordPlaceholder")} autoComplete={isUp ? "new-password" : "current-password"} className="pe-11" />
          <button type="button" onClick={() => setShowPw(!showPw)} aria-label={showPw ? t("authUx.hidePassword") : t("authUx.showPassword")} aria-pressed={showPw} className="absolute end-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-slate-500 hover:text-slate-700">{showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
        </div>
        {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password}</p>}</div>
      {isUp && (
        <div><label htmlFor="a-confirm" className="mb-1.5 block text-sm font-medium text-slate-700">{t("authUx.confirmPassword")}</label>
          <div className="relative">
            <Input id="a-confirm" type={showConfirm ? "text" : "password"} value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} placeholder={t("authUx.confirmPasswordPlaceholder")} autoComplete="new-password" className="pe-11" />
            <button type="button" onClick={() => setShowConfirm(!showConfirm)} aria-label={showConfirm ? t("authUx.hidePassword") : t("authUx.showPassword")} aria-pressed={showConfirm} className="absolute end-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-slate-500 hover:text-slate-700">{showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
          </div>
          {errors.confirm && <p className="mt-1 text-xs text-red-600">{errors.confirm}</p>}</div>
      )}
      {!isUp && (
        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 text-slate-600"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 accent-emerald-700" /> {t("auth.rememberMe")}</label>
          <button type="button" onClick={() => toast(t("authUx.resetTitle"), t("authUx.resetBody"), "info")} className="font-medium text-brand hover:text-brand-dark">{t("auth.forgotPassword")}</button>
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

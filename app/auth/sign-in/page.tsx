"use client";
import MarketingNav from "@/components/MarketingNav";
import AuthForm from "@/components/AuthForm";
import { Card } from "@/components/ui/primitives";
import { Logo } from "@/components/MarketingNav";
import { Info } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

export default function SignIn() {
  const { t } = useLanguage();
  return (
    <div className="min-h-screen bg-paper"><MarketingNav />
      <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
        <Card className="p-6 sm:p-8">
          <div className="mb-6 flex justify-center"><Logo /></div>
          <div className="mb-6 flex items-start gap-2.5 rounded-md border border-amber-200 bg-amber-50 p-3.5" role="note">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <div><p className="text-sm font-semibold text-slate-900">{t("authUx.demoBannerTitle")}</p>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{t("authUx.demoBannerBody")}</p></div>
          </div>
          <h1 className="text-center text-2xl font-semibold text-slate-900">{t("auth.signInTitle")}</h1>
          <p className="mt-1 text-center text-sm text-slate-500">{t("auth.signInSubtitle")}</p>
          <div className="mt-6"><AuthForm mode="sign-in" /></div>
        </Card>
      </div>
    </div>
  );
}

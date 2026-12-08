"use client";
import Link from "next/link";
import MarketingNav, { Footer } from "@/components/MarketingNav";
import { useLanguage } from "@/lib/i18n";

export default function NotFound() {
  const { t } = useLanguage();
  return (
    <div className="min-h-screen bg-white"><MarketingNav />
      <div className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
        <p className="font-display text-6xl font-semibold text-ink-900">404</p>
        <h1 className="mt-4 text-2xl font-semibold text-slate-900">{t("notFound.title")}</h1>
        <p className="mt-2 text-slate-600">{t("notFound.body")}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/app" className="inline-flex h-11 items-center rounded-md bg-brand px-5 text-sm font-medium text-white hover:bg-brand-dark">{t("notFound.goApp")}</Link>
          <Link href="/app" className="inline-flex h-11 items-center rounded-md border border-line px-5 text-sm font-medium text-slate-800 hover:bg-slate-50">{t("notFound.backHome")}</Link>
        </div>
      </div>
      <Footer />
    </div>
  );
}

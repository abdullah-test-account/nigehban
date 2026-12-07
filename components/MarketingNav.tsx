"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Scale, Menu, X, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage, LanguageSwitcher } from "@/lib/i18n";

const LINKS = [
  { href: "/", key: "nav.home" },
  { href: "/about", key: "nav.about" },
  { href: "/features", key: "nav.features" },
  { href: "/how-it-works", key: "nav.howItWorks" },
  { href: "/resources", key: "nav.resources" },
  { href: "/contact", key: "nav.contact" },
];

export function Logo({ dark = false }: { dark?: boolean }) {
  const { t } = useLanguage();
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-md bg-ink-900 text-white"><Scale className="h-5 w-5" /></span>
      <span className="leading-none">
        <span className={cn("block text-[17px] font-bold tracking-tight", dark ? "text-white" : "text-ink-900")}>{t("brand.name")}</span>
        <span className="mt-0.5 block text-[10px] font-medium uppercase tracking-[0.14em] text-brand">{t("brand.pakistanLegal")}</span>
      </span>
    </Link>
  );
}

export default function MarketingNav() {
  const { t } = useLanguage();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-1 lg:flex" aria-label={t("marketingNav.mainNavAria")}>
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={cn("rounded-md px-3 py-2 text-sm font-medium transition-colors", pathname === l.href ? "bg-slate-100 text-ink-900" : "text-slate-600 hover:bg-slate-50 hover:text-ink-900")}>{t(l.key)}</Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <LanguageSwitcher />
          <Link href="/auth/sign-in" className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">{t("nav.signIn")}</Link>
          <Link href="/app" className="inline-flex h-10 items-center gap-2 rounded-md bg-brand px-4 text-sm font-medium text-white hover:bg-brand-dark">{t("nav.openApp")} <ArrowRight className="h-4 w-4 rtl:-scale-x-100" /></Link>
        </div>
        <button className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-slate-700 hover:bg-slate-100 lg:hidden" onClick={() => setOpen(!open)} aria-label={t("marketingNav.toggleMenuAria")} aria-expanded={open}>
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <nav className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-line bg-white px-4 py-3 lg:hidden" aria-label={t("marketingNav.mobileNavAria")}>
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className={cn("block rounded-md px-3 py-2.5 text-sm font-medium", pathname === l.href ? "bg-slate-100 text-ink-900" : "text-slate-600")}>{t(l.key)}</Link>
          ))}
          <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
            <LanguageSwitcher />
          </div>
          <div className="mt-2 flex gap-2 border-t border-line pt-3">
            <Link href="/auth/sign-in" onClick={() => setOpen(false)} className="flex h-11 flex-1 items-center justify-center rounded-md border border-line text-sm font-medium">{t("nav.signIn")}</Link>
            <Link href="/app" onClick={() => setOpen(false)} className="flex h-11 flex-1 items-center justify-center rounded-md bg-brand text-sm font-medium text-white">{t("nav.openApp")}</Link>
          </div>
        </nav>
      )}
    </header>
  );
}

export function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="border-t border-line bg-ink-900 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div>
          <Logo dark />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-400">{t("brand.footerTagline")}</p>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-white">{t("footer.product")}</h4>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/features" className="hover:text-white">{t("nav.features")}</Link></li>
            <li><Link href="/how-it-works" className="hover:text-white">{t("nav.howItWorks")}</Link></li>
            <li><Link href="/app/security" className="hover:text-white">{t("nav.security")}</Link></li>
            <li><Link href="/app/agents" className="hover:text-white">{t("nav.agents")}</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-white">{t("footer.resourcesCol")}</h4>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/resources" className="hover:text-white">{t("footer.constitution")}</Link></li>
            <li><Link href="/resources" className="hover:text-white">{t("footer.penalCode")}</Link></li>
            <li><Link href="/resources" className="hover:text-white">{t("footer.peca")}</Link></li>
            <li><Link href="/resources" className="hover:text-white">{t("footer.consumer")}</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-white">{t("footer.company")}</h4>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/about" className="hover:text-white">{t("about.eyebrow")}</Link></li>
            <li><Link href="/contact" className="hover:text-white">{t("contact.eyebrow")}</Link></li>
            <li><Link href="/auth/sign-in" className="hover:text-white">{t("nav.signIn")}</Link></li>
            <li><Link href="/auth/sign-up" className="hover:text-white">{t("nav.signUp")}</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>{t("brand.copyright")}</p>
          <p>{t("brand.builtFor")}</p>
        </div>
      </div>
    </footer>
  );
}

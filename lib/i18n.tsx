// Lightweight English + Urdu i18n for MeraHaq — no new dependency.
// Usage: wrap the app in <LanguageProvider>, then const { t, locale, setLocale } = useLanguage().
// Dictionaries are split: shared strings live here (brand/nav/common); page strings live
// in lib/i18n/*.ts fragments (marketing, appcore, apptools) and are merged below.
"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { dict as marketingDict } from "./i18n/marketing";
import { dict as appcoreDict } from "./i18n/appcore";
import { dict as apptoolsDict } from "./i18n/apptools";

export type Locale = "en" | "ur";
export const LANGUAGE_KEY = "merahaq-language";
export type DictNode = { [key: string]: string | DictNode };
export type Dict = { en: DictNode; ur: DictNode };

function mergeDicts(...dicts: Dict[]): Dict {
  const en: DictNode = {};
  const ur: DictNode = {};
  for (const d of dicts) {
    Object.assign(en, d.en);
    Object.assign(ur, d.ur);
  }
  return { en, ur };
}

const CORE: Dict = {
  en: {
    brand: {
      name: "MeraHaq",
      nameUrdu: "میرا حق",
      tagline: "Pakistan's AI legal assistant, verified and secured",
      legalAssistant: "Legal Assistant",
      pakistanLegal: "Pakistan · Legal Assistant",
      demoDisclaimer: "MeraHaq — demonstration platform. Answers are general legal information, not legal advice. Data is stored only in your browser.",
      footerTagline: "Pakistan's AI legal assistant, verified and secured. Multi-agent research, document analysis and draft generation for Pakistani law.",
      copyright: "© 2026 MeraHaq. Demonstration platform — answers are general legal information, not legal advice.",
      builtFor: "Built for the people of Pakistan · English & Urdu",
    },
    nav: {
      home: "Home",
      about: "About",
      features: "Features",
      howItWorks: "How It Works",
      resources: "Legal Resources",
      contact: "Contact",
      signIn: "Sign in",
      signUp: "Create an account",
      openApp: "Open the app",
      dashboard: "Dashboard",
      ask: "Ask a Question",
      documents: "Document Analysis",
      generate: "Generate Document",
      verify: "Verify an Answer",
      security: "AI Security",
      agents: "Multi-Agent System",
      library: "Legal Library",
      saved: "Saved Items",
      history: "Activity History",
      notifications: "Notifications",
      settings: "Settings",
      workspace: "Workspace",
      securityAgents: "Security & Agents",
      librarySection: "Library",
      account: "Account",
      profileSettings: "Profile & settings",
      signOut: "Sign out",
      demoAccount: "Demo account",
      guestUser: "Guest User",
      markAllRead: "Mark all read",
      viewAllNotifications: "View all notifications",
      searchPlaceholder: "Search laws, questions, documents…",
      searchAria: "Global search",
      securityStatus: "Security status",
      securityStatusText: "All agents operational. 22 injection attempts blocked this week.",
      viewSecurityCentre: "View security centre →",
    },
    common: {
      search: "Search",
      save: "Save",
      saved: "Saved",
      copy: "Copy",
      copied: "Copied",
      download: "Download",
      delete: "Delete",
      cancel: "Cancel",
      new: "New",
      ask: "Ask",
      send: "Send",
      verify: "Verify",
      generate: "Generate",
      close: "Close",
      view: "View",
      clear: "Clear",
      back: "Back",
      next: "Next",
      submit: "Submit",
      loading: "Loading…",
      all: "All",
      yes: "Yes",
      no: "No",
      viewAll: "View all →",
      open: "Open",
      learnMore: "Learn more",
      demo: "Demo",
      retry: "Retry",
      rename: "Rename",
      edit: "Edit",
      remove: "Remove",
      apply: "Apply",
      reset: "Reset",
      export: "Export",
      print: "Print",
      share: "Share",
      done: "Done",
      confirm: "Confirm",
      optional: "Optional",
      required: "Required",
      results: "results",
      noResults: "No results found",
      language: "Language",
      english: "English",
      urdu: "اردو",
    },
  },
  ur: {
    brand: {
      name: "MeraHaq",
      nameUrdu: "میرا حق",
      tagline: "پاکستان کا اے آئی قانونی معاون — تصدیق شدہ اور محفوظ",
      legalAssistant: "قانونی معاون",
      pakistanLegal: "پاکستان · قانونی معاون",
      demoDisclaimer: "میرا حق — نمائشی پلیٹ فارم۔ جوابات عام قانونی معلومات ہیں، قانونی مشورہ نہیں۔ ڈیٹا صرف آپ کے براؤزر میں محفوظ ہوتا ہے۔",
      footerTagline: "پاکستان کا اے آئی قانونی معاون — تصدیق شدہ اور محفوظ۔ پاکستانی قانون کے لیے ملٹی ایجنٹ تحقیق، دستاویزات کا تجزیہ اور مسودہ سازی۔",
      copyright: "© 2026 میرا حق۔ نمائشی پلیٹ فارم — جوابات عام قانونی معلومات ہیں، قانونی مشورہ نہیں۔",
      builtFor: "پاکستان کے لوگوں کے لیے بنایا گیا · انگریزی اور اردو",
    },
    nav: {
      home: "ہوم",
      about: "تعارف",
      features: "خصوصیات",
      howItWorks: "طریقہ کار",
      resources: "قانونی وسائل",
      contact: "رابطہ",
      signIn: "سائن ان",
      signUp: "اکاؤنٹ بنائیں",
      openApp: "ایپ کھولیں",
      dashboard: "ڈیش بورڈ",
      ask: "سوال پوچھیں",
      documents: "دستاویزات کا تجزیہ",
      generate: "دستاویز بنائیں",
      verify: "جواب کی تصدیق کریں",
      security: "اے آئی سیکیورٹی",
      agents: "ملٹی ایجنٹ نظام",
      library: "قانونی لائبریری",
      saved: "محفوظ شدہ",
      history: "سرگرمی کی تاریخ",
      notifications: "اطلاعات",
      settings: "ترتیبات",
      workspace: "ورک اسپیس",
      securityAgents: "سیکیورٹی اور ایجنٹس",
      librarySection: "لائبریری",
      account: "اکاؤنٹ",
      profileSettings: "پروفائل اور ترتیبات",
      signOut: "سائن آؤٹ",
      demoAccount: "نمائشی اکاؤنٹ",
      guestUser: "مہمان صارف",
      markAllRead: "سب کو پڑھا ہوا نشان زد کریں",
      viewAllNotifications: "تمام اطلاعات دیکھیں",
      searchPlaceholder: "قوانین، سوالات، دستاویزات تلاش کریں…",
      searchAria: "عالمی تلاش",
      securityStatus: "سیکیورٹی کی صورتحال",
      securityStatusText: "تمام ایجنٹس فعال ہیں۔ اس ہفتے 22 انجیکشن کی کوششیں روکی گئیں۔",
      viewSecurityCentre: "سیکیورٹی مرکز دیکھیں ←",
    },
    common: {
      search: "تلاش کریں",
      save: "محفوظ کریں",
      saved: "محفوظ ہو گیا",
      copy: "نقل کریں",
      copied: "نقل ہو گیا",
      download: "ڈاؤن لوڈ کریں",
      delete: "حذف کریں",
      cancel: "منسوخ کریں",
      new: "نیا",
      ask: "پوچھیں",
      send: "بھیجیں",
      verify: "تصدیق کریں",
      generate: "بنائیں",
      close: "بند کریں",
      view: "دیکھیں",
      clear: "صاف کریں",
      back: "واپس",
      next: "آگے",
      submit: "جمع کریں",
      loading: "لوڈ ہو رہا ہے…",
      all: "سب",
      yes: "ہاں",
      no: "نہیں",
      viewAll: "سب دیکھیں ←",
      open: "کھولیں",
      learnMore: "مزید جانیں",
      demo: "نمائش",
      retry: "دوبارہ کوشش کریں",
      rename: "نام تبدیل کریں",
      edit: "ترمیم کریں",
      remove: "ہٹائیں",
      apply: "لاگو کریں",
      reset: "ری سیٹ کریں",
      export: "برآمد کریں",
      print: "پرنٹ کریں",
      share: "شیئر کریں",
      done: "مکمل",
      confirm: "تصدیق کریں",
      optional: "اختیاری",
      required: "ضروری",
      results: "نتائج",
      noResults: "کوئی نتیجہ نہیں ملا",
      language: "زبان",
      english: "English",
      urdu: "اردو",
    },
  },
};

export const DICTS: Dict = mergeDicts(CORE, marketingDict, appcoreDict, apptoolsDict);

function lookup(dict: DictNode, path: string): string | undefined {
  const parts = path.split(".");
  let cur: string | DictNode | undefined = dict;
  for (const p of parts) {
    if (cur && typeof cur === "object") cur = (cur as DictNode)[p];
    else return undefined;
  }
  return typeof cur === "string" ? cur : undefined;
}

export interface LanguageContextValue {
  locale: Locale;
  dir: "ltr" | "rtl";
  setLocale: (l: Locale) => void;
  t: (path: string, vars?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  locale: "en",
  dir: "ltr",
  setLocale: () => {},
  t: (path) => lookup(DICTS.en, path) ?? path,
});

function initialLocale(): Locale {
  if (typeof window === "undefined") return "en";
  try {
    const param = new URLSearchParams(window.location.search).get("lang");
    if (param === "ur" || param === "en") return param;
    const stored = localStorage.getItem(LANGUAGE_KEY);
    if (stored === "ur" || stored === "en") return stored;
  } catch { /* ignore */ }
  return "en";
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    setLocaleState(initialLocale());
  }, []);

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    try { localStorage.setItem(LANGUAGE_KEY, l); } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = locale;
    root.dir = locale === "ur" ? "rtl" : "ltr";
    root.classList.toggle("lang-ur", locale === "ur");
  }, [locale]);

  const t = useCallback(
    (path: string, vars?: Record<string, string | number>) => {
      let s = lookup(DICTS[locale], path) ?? lookup(DICTS.en, path) ?? path;
      if (vars) {
        for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
      }
      return s;
    },
    [locale]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({ locale, dir: locale === "ur" ? "rtl" : "ltr", setLocale, t }),
    [locale, setLocale, t]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}

// EN | اردو pill toggle — used in MarketingNav and the AppShell header.
export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const { locale, setLocale } = useLanguage();
  const base = "flex items-center rounded-md border border-line bg-white text-xs font-semibold";
  const btn = (active: boolean) =>
    `h-8 px-3 transition-colors ${active ? "bg-ink-900 text-white" : "text-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800"}`;
  return (
    <div className={`${base} ${className}`} role="group" aria-label="Language / زبان">
      <button type="button" onClick={() => setLocale("en")} aria-pressed={locale === "en"} className={`${btn(locale === "en")} rounded-s-md`}>
        EN
      </button>
      <button type="button" onClick={() => setLocale("ur")} aria-pressed={locale === "ur"} className={`${btn(locale === "ur")} rounded-e-md`}>
        اردو
      </button>
    </div>
  );
}

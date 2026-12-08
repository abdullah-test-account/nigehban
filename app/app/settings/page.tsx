"use client";
import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { Card, CardHeader, Button, Input } from "@/components/ui/primitives";
import { Select } from "@/components/ui/Select";
import { useToast } from "@/components/ui/toast";
import { load, save, KEYS, DEFAULT_SETTINGS, type Settings } from "@/lib/store";
import { LANGUAGE_KEY, useLanguage } from "@/lib/i18n";
import { User, Globe, Moon, Bell, ShieldCheck, Trash2, Palette } from "lucide-react";
import { ThemePicker } from "@/components/ThemePicker";

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? "bg-brand" : "bg-slate-300"}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? "start-[22px]" : "start-0.5"}`} />
    </button>
  );
}

const NOTIF_ROWS = [
  { key: "emailNotif" as const, titleKey: "settings.notifEmail", hintKey: "settings.notifEmailHint" },
  { key: "securityNotif" as const, titleKey: "settings.notifSecurity", hintKey: "settings.notifSecurityHint" },
  { key: "weeklyDigest" as const, titleKey: "settings.notifDigest", hintKey: "settings.notifDigestHint" },
];

export default function SettingsPage() {
  const toast = useToast();
  const { t, locale, setLocale } = useLanguage();
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [savedTick, setSavedTick] = useState(false);
  // Profile fields are a draft until "Save profile" is pressed: they are
  // NOT auto-saved (toggles below are, and are labelled as such).
  const [draftName, setDraftName] = useState(DEFAULT_SETTINGS.name);
  const [draftEmail, setDraftEmail] = useState(DEFAULT_SETTINGS.email);
  const [confirmingClear, setConfirmingClear] = useState(false);

  // Load stored settings and reconcile the language with the global locale
  // (nigehban-language). The global locale wins when the two disagree: e.g.
  // after the header language switcher was used, and the reconciled value
  // is written back through the normal settings save path below.
  useEffect(() => {
    const loaded = load(KEYS.settings, DEFAULT_SETTINGS);
    let storedLang: string | null = null;
    try { storedLang = localStorage.getItem(LANGUAGE_KEY); } catch { /* ignore */ }
    const effective = storedLang === "ur" || storedLang === "en" ? storedLang : loaded.language;
    setSettings({ ...loaded, language: effective });
    setDraftName(loaded.name); setDraftEmail(loaded.email);
    if (effective !== locale) setLocale(effective);
    // Run once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    save(KEYS.settings, settings);
    document.documentElement.classList.toggle("dark", settings.dark);
  }, [settings]);

  const update = (patch: Partial<Settings>) => { setSettings((s) => ({ ...s, ...patch })); setSavedTick(true); setTimeout(() => setSavedTick(false), 1500); };
  const changeLanguage = (lang: "en" | "ur") => {
    setLocale(lang);
    update({ language: lang });
  };
  const saveProfile = () => {
    if (draftName.trim().length < 2) { toast(t("settings.toastNameTitle"), t("settings.toastNameBody"), "error"); return; }
    if (!/^\S+@\S+\.\S+$/.test(draftEmail)) { toast(t("settings.toastEmailTitle"), t("settings.toastEmailBody"), "error"); return; }
    setSettings((s) => ({ ...s, name: draftName.trim(), email: draftEmail.trim() }));
    save(KEYS.user, { name: draftName.trim(), email: draftEmail.trim(), signedInAt: new Date().toISOString() });
    toast(t("settings.toastProfileTitle"), t("settings.toastProfileBody"));
  };
  const clearAll = () => {
    // Delete all Nigehban data, but keep the language choice: deleting data
    // must not silently switch the interface back to English.
    const keepLang = locale;
    Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
    localStorage.removeItem("nigehban-doc-history"); localStorage.removeItem("nigehban-recent-lib"); localStorage.removeItem("nigehban-saved-docs"); localStorage.removeItem("nigehban-saved-doc-names"); localStorage.removeItem("nigehban-generate-form");
    document.documentElement.classList.remove("dark");
    setSettings({ ...DEFAULT_SETTINGS, language: keepLang });
    setDraftName(DEFAULT_SETTINGS.name); setDraftEmail(DEFAULT_SETTINGS.email);
    setConfirmingClear(false);
    toast(t("settings.toastClearedTitle"), t("settings.toastClearedBody"), "info");
  };

  return (
    <AppShell title={t("settings.title")} subtitle={t("settings.subtitle")}>
      {savedTick && <p className="mb-4 rounded-md bg-brand-light px-4 py-2 text-sm text-brand" role="status">{t("settings.savedTick")}</p>}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="min-w-0">
          <CardHeader title={t("settings.profileTitle")} sub={t("settings.profileSub")} />
          <div className="space-y-4 px-5 py-5">
            <div className="flex items-center gap-4">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-ink-900 text-lg font-bold text-white">{settings.name.split(" ").map((w) => w[0]).slice(0, 2).join("") || "?"}</span>
              <div className="min-w-0"><p className="truncate font-semibold text-slate-900">{settings.name}</p><p className="break-all text-sm text-slate-500">{settings.email}</p><p className="text-xs text-slate-500">{t("settings.demoLine")}</p></div>
            </div>
            <div><label htmlFor="s-name" className="mb-1.5 block text-sm font-medium text-slate-700">{t("settings.nameLabel")}</label><Input id="s-name" value={draftName} onChange={(e) => setDraftName(e.target.value)} /></div>
            <div><label htmlFor="s-email" className="mb-1.5 block text-sm font-medium text-slate-700">{t("settings.emailLabel")}</label><Input id="s-email" type="email" value={draftEmail} onChange={(e) => setDraftEmail(e.target.value)} /></div>
            <Button className="min-h-11" onClick={saveProfile}><User className="h-4 w-4" /> {t("settings.saveProfile")}</Button>
          </div>
        </Card>

        <div className="min-w-0 space-y-5">
          <Card>
            <CardHeader title={t("settings.langTitle")} sub={t("settings.langSub")} />
            <div className="space-y-4 px-5 py-5">
              <div className="flex items-center justify-between gap-4">
                <div className="flex min-w-0 flex-1 items-center gap-3"><Globe className="h-5 w-5 shrink-0 text-slate-500" /><div className="min-w-0"><p className="text-sm font-medium text-slate-900">{t("settings.langLabel")}</p><p className="text-xs text-slate-500">{t("settings.langHint")}</p></div></div>
                <Select value={locale} onChange={(v) => changeLanguage(v as "en" | "ur")} ariaLabel={t("settings.langLabel")} className="shrink-0" buttonClassName="w-auto"
                  options={[{ value: "en", label: t("common.english") }, { value: "ur", label: `${t("common.urdu")} (Urdu)` }]} />
              </div>
              <div className="flex items-center justify-between gap-4">
                <div className="flex min-w-0 flex-1 items-center gap-3"><Palette className="h-5 w-5 shrink-0 text-slate-500" /><div className="min-w-0"><p className="text-sm font-medium text-slate-900">{t("settings.themeLabel")}</p><p className="text-xs text-slate-500">{t("settings.themeHint")}</p></div></div>
                <ThemePicker className="shrink-0" />
              </div>
              <div className="flex items-center justify-between gap-4">
                <div className="flex min-w-0 flex-1 items-center gap-3"><Moon className="h-5 w-5 shrink-0 text-slate-500" /><div className="min-w-0"><p className="text-sm font-medium text-slate-900">{t("settings.darkLabel")}</p><p className="text-xs text-slate-500">{t("settings.darkHint")}</p></div></div>
                <Toggle checked={settings.dark} onChange={(v) => update({ dark: v })} label={t("settings.darkLabel")} />
              </div>
            </div>
          </Card>

          <Card className="min-w-0">
            <CardHeader title={t("settings.notifTitle")} sub={t("settings.notifSub")} />
            <div className="space-y-4 px-5 py-5">
              {NOTIF_ROWS.map((row) => (
                <div key={row.key} className="flex items-center justify-between gap-4">
                  <div className="flex min-w-0 flex-1 items-center gap-3"><Bell className="h-5 w-5 shrink-0 text-slate-500" /><div className="min-w-0"><p className="text-sm font-medium text-slate-900">{t(row.titleKey)}</p><p className="text-xs text-slate-500">{t(row.hintKey)}</p></div></div>
                  <Toggle checked={settings[row.key]} onChange={(v) => update({ [row.key]: v })} label={t(row.titleKey)} />
                </div>
              ))}
            </div>
          </Card>

          <Card className="min-w-0">
            <CardHeader title={t("settings.privacyTitle")} sub={t("settings.privacySub")} />
            <div className="space-y-4 px-5 py-5">
              <p className="flex items-start gap-2 text-sm leading-relaxed text-slate-600"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand" /> {t("settings.privacyBody")}</p>
              <div className="rounded-md border border-red-200 bg-red-50 p-4">
                <p className="text-sm font-semibold text-red-800">{t("settings.dangerTitle")}</p>
                <p className="mt-1 text-xs leading-relaxed text-red-700">{t("settings.dangerBody")}</p>
                {confirmingClear ? (
                  <span className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium text-red-800">{t("settings.confirmClear")}</span>
                    <Button variant="danger" size="sm" className="min-h-11" onClick={clearAll}>{t("settings.confirmClearYes")}</Button>
                    <Button variant="ghost" size="sm" className="min-h-11" onClick={() => setConfirmingClear(false)}>{t("common.cancel")}</Button>
                  </span>
                ) : (
                  <Button variant="danger" size="sm" className="mt-3 min-h-11" onClick={() => setConfirmingClear(true)}><Trash2 className="h-4 w-4" /> {t("settings.deleteAll")}</Button>
                )}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}

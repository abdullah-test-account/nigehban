"use client";
import { useTheme, THEMES } from "@/lib/theme";
import { Select } from "@/components/ui/Select";
import { useLanguage } from "@/lib/i18n";

// Accent theme picker: a swatch + name dropdown built on the shared Select
// component. Used in the app header and in Settings → Appearance.
export function ThemePicker({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const { t } = useLanguage();
  return (
    <Select value={theme.id} onChange={setTheme} ariaLabel={t("settings.themePickerLabel")} className={className} buttonClassName="w-auto"
      options={THEMES.map((th) => ({ value: th.id, label: th.name, swatch: th.hex }))} />
  );
}

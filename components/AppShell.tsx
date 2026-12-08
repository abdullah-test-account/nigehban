"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Scale, LayoutDashboard, MessageSquareText, ShieldCheck, Bot, FileSearch, PenLine, BadgeCheck, BookOpen, Bookmark, History, Bell, Settings, Menu, X, Search, LogOut, User, ChevronDown, Moon, Sun, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import { load, save, KEYS, DEFAULT_SETTINGS } from "@/lib/store";
import type { NotificationItem } from "@/lib/types";
import { SEED_NOTIFICATIONS } from "@/lib/data";
import { useToast } from "@/components/ui/toast";
import { useLanguage, LanguageSwitcher } from "@/lib/i18n";
import { ThemePicker } from "@/components/ThemePicker";

function SidebarContent({ onNavigate, showLanguage = false, collapsed = false, onToggleCollapse }: { onNavigate?: () => void; showLanguage?: boolean; collapsed?: boolean; onToggleCollapse?: () => void }) {
  const pathname = usePathname();
  const { t } = useLanguage();
  const NAV = [
    { section: t("nav.workspace") },
    { href: "/app", label: t("nav.dashboard"), icon: LayoutDashboard },
    { href: "/app/ask", label: t("nav.ask"), icon: MessageSquareText },
    { href: "/app/documents", label: t("nav.documents"), icon: FileSearch },
    { href: "/app/generate", label: t("nav.generate"), icon: PenLine },
    { href: "/app/verify", label: t("nav.verify"), icon: BadgeCheck },
    { section: t("nav.securityAgents") },
    { href: "/app/security", label: t("nav.security"), icon: ShieldCheck },
    { href: "/app/agents", label: t("nav.agents"), icon: Bot },
    { section: t("nav.librarySection") },
    { href: "/app/library", label: t("nav.library"), icon: BookOpen },
    { href: "/app/saved", label: t("nav.saved"), icon: Bookmark },
    { href: "/app/history", label: t("nav.history"), icon: History },
    { href: "/app/notifications", label: t("nav.notifications"), icon: Bell },
    { section: t("nav.account") },
    { href: "/app/settings", label: t("nav.settings"), icon: Settings },
  ];
  return (
    <div className="flex h-full flex-col">
      <Link href="/app" onClick={onNavigate} className={cn("flex items-center gap-2.5 border-b border-line py-4", collapsed ? "justify-center px-0" : "px-5")}>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-brand text-white"><Scale className="h-5 w-5" /></span>
        {!collapsed && (
          <span className="leading-none">
            <span className="block text-[17px] font-bold tracking-tight text-ink-900 dark:text-white">{t("brand.name")}</span>
            <span className="mt-0.5 block text-[10px] font-medium uppercase tracking-[0.14em] text-brand">{t("brand.legalAssistant")}</span>
          </span>
        )}
      </Link>
      <nav className="scrollbar-thin flex-1 overflow-y-auto px-3 py-4" aria-label={t("shell.navAria")}>
        {NAV.map((item, i) =>
          "section" in item ? (
            collapsed ? null : (
              <p key={i} className="px-3 pb-1.5 pt-4 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 first:pt-1">{item.section}</p>
            )
          ) : (
            <Link key={item.href} href={item.href!} onClick={onNavigate} aria-current={pathname === item.href ? "page" : undefined} title={collapsed ? item.label : undefined}
              className={cn("mb-0.5 flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                collapsed && "justify-center px-0",
                pathname === item.href ? "bg-brand-dark text-white" : "text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-slate-100")}>
              <item.icon className="h-4 w-4 shrink-0" />{!collapsed && item.label}
            </Link>
          )
        )}
      </nav>
      <div className="border-t border-line p-3">
        {showLanguage && (
          <div className="mb-3 flex justify-start"><LanguageSwitcher /></div>
        )}
        {onToggleCollapse && (
          <button type="button" onClick={onToggleCollapse} title={collapsed ? t("shellUx.expandSidebar") : t("shellUx.collapseSidebar")} aria-label={collapsed ? t("shellUx.expandSidebar") : t("shellUx.collapseSidebar")} aria-expanded={!collapsed}
            className={cn("mb-2 flex h-10 w-full items-center gap-2 rounded-md px-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800", collapsed && "justify-center px-0")}>
            {collapsed ? <PanelLeftOpen className="h-4 w-4 shrink-0" /> : (<><PanelLeftClose className="h-4 w-4 shrink-0" /><span>{t("shellUx.collapseSidebar")}</span></>)}
          </button>
        )}
        {/* Slim security strip (2026-12-08): the old three-line badge took ~110px
            and squeezed the nav. One row, ~40px tall; the full text lives in the
            tooltip, and it links to the security centre. Collapsed, it is an
            icon-only chip with the same link and tooltip. */}
        <Link href="/app/security" onClick={onNavigate} title={t("nav.securityStatusText")} aria-label={t("nav.securityStatusText")} className={cn("flex h-10 items-center gap-1.5 rounded-md border border-line bg-brand-light px-2 transition-colors hover:border-brand", collapsed && "justify-center px-0")}>
          <ShieldCheck className="h-4 w-4 shrink-0 text-brand" />
          {!collapsed && (
            <>
              <span className="truncate text-[11px] font-semibold text-slate-900">{t("dashboard.allAgents")}</span>
              <span className="ms-auto shrink-0 rounded-full bg-brand px-1.5 py-0.5 text-[10px] font-bold text-white">22 {t("dashboard.secBlocked")}</span>
            </>
          )}
        </Link>
      </div>
    </div>
  );
}

export default function AppShell({ children, title, subtitle, fillHeight = false }: { children: ReactNode; title: string; subtitle?: string; fillHeight?: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const toast = useToast();
  const { t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [dark, setDark] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setUser(load(KEYS.user, null));
    setNotifications(load(KEYS.notifications, SEED_NOTIFICATIONS));
    setDark(load(KEYS.settings, DEFAULT_SETTINGS).dark);
    setCollapsed(load(KEYS.sidebarCollapsed, false));
    const onClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (userRef.current && !userRef.current.contains(e.target as Node)) setUserOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setMobileOpen(false); setNotifOpen(false); setUserOpen(false); }
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onClick); document.removeEventListener("keydown", onKey); };
  }, [pathname]);

  const unread = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);
  const markAllRead = () => {
    const next = notifications.map((n) => ({ ...n, read: true }));
    setNotifications(next); save(KEYS.notifications, next);
  };
  const doSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!search.trim()) return;
    router.push(`/app/library?q=${encodeURIComponent(search.trim())}`);
    setSearch("");
    setMobileSearchOpen(false);
  };
  const toggleCollapse = () => {
    const next = !collapsed;
    setCollapsed(next);
    save(KEYS.sidebarCollapsed, next);
  };
  const toggleDark = () => {
    const next = !dark;
    setDark(next);
    const settings = load(KEYS.settings, DEFAULT_SETTINGS);
    save(KEYS.settings, { ...settings, dark: next });
    document.documentElement.classList.toggle("dark", next);
  };
  const signOut = () => {
    localStorage.removeItem(KEYS.user);
    toast(t("shell.signedOut"), t("shell.signedOutBody"), "info");
    router.push("/auth/sign-in");
  };

  return (
    // fillHeight (used by the Ask chat page): the shell fills exactly one
    // viewport (h-dvh, no page scroll) and the page's own content area
    // scrolls internally. Other pages keep the normal scrolling layout.
    <div className={cn("bg-paper", fillHeight ? "flex h-dvh flex-col overflow-hidden" : "min-h-screen")}>
      <a href="#main-content" className="skip-link">{t("shellUx.skipToMain")}</a>
      {/* Desktop sidebar: collapses to an icons-only 72px strip on desktop
          (toggle in the sidebar footer); the mobile drawer stays full-width. */}
      <aside className={cn("fixed inset-y-0 start-0 z-40 hidden border-e border-line bg-white transition-[width] duration-300 lg:block", collapsed ? "w-[4.5rem]" : "w-64")}><SidebarContent collapsed={collapsed} onToggleCollapse={toggleCollapse} /></aside>
      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink-950/50" onClick={() => setMobileOpen(false)} />
          <aside id="mobile-drawer" className="absolute inset-y-0 start-0 w-[min(88vw,18rem)] bg-white shadow-xl"><SidebarContent onNavigate={() => setMobileOpen(false)} showLanguage /></aside>
          <button className="absolute end-4 top-4 flex h-11 w-11 items-center justify-center rounded-md bg-white text-slate-700 shadow-sm" onClick={() => setMobileOpen(false)} aria-label={t("shell.closeMenu")}><X className="h-5 w-5" /></button>
        </div>
      )}
      <div className={cn(collapsed ? "lg:ps-[4.5rem]" : "lg:ps-64", "transition-[padding] duration-300", fillHeight && "flex min-h-0 flex-1 flex-col")}>
        {/* Header: bg-white/95 (not bg-white) is why dark mode never darkened
            it, the global .dark .bg-white override does not match the /95
            variant. The explicit dark: background below fixes that. */}
        <header className="sticky top-0 z-30 shrink-0 border-b border-line bg-white/95 backdrop-blur dark:bg-[#101F33]/95">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
            <button className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden" onClick={() => setMobileOpen(true)} aria-label={t("shell.openMenu")} aria-expanded={mobileOpen} aria-haspopup="true" aria-controls="mobile-drawer"><Menu className="h-5 w-5" /></button>
            {/* Search: the left zone of the header. On mobile it collapses
                to a search icon that opens a full-width row below. */}
            <form onSubmit={doSearch} className="relative hidden min-w-0 flex-1 md:block">
              <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("library.searchPlaceholder")} aria-label={t("library.searchAria")} className="h-10 w-full max-w-md rounded-md border border-line bg-white ps-9 pe-3 text-sm placeholder:text-slate-500" />
            </form>
            {/* Controls: the right zone of the header. */}
            <div className="ms-auto flex shrink-0 items-center gap-1 sm:gap-2">
              <button type="button" onClick={() => setMobileSearchOpen((o) => !o)} className="flex h-11 w-11 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 md:hidden" aria-label={t("library.searchAria")} aria-expanded={mobileSearchOpen}><Search className="h-5 w-5" /></button>
              <ThemePicker className="hidden shrink-0 md:block" />
              <LanguageSwitcher className="hidden md:flex" />
              <button onClick={toggleDark} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-slate-200" aria-label={dark ? t("shellUx.lightMode") : t("shellUx.darkMode")} aria-pressed={dark}>
                {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </button>
            <div className="relative" ref={notifRef}>
              <button onClick={() => { setNotifOpen(!notifOpen); setUserOpen(false); }} className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-slate-200" aria-label={t("shell.notificationsUnread", { count: unread })} aria-expanded={notifOpen} aria-haspopup="true" aria-controls="header-notifications">
                <Bell className="h-5 w-5" />
                {unread > 0 && <span className="absolute end-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white">{unread}</span>}
              </button>
              {notifOpen && (
                <div id="header-notifications" className="absolute end-0 mt-2 w-[min(92vw,360px)] rounded-lg border border-line bg-white shadow-card">
                  <div className="flex items-center justify-between border-b border-line px-4 py-3">
                    <h2 className="text-sm font-semibold text-slate-900">{t("nav.notifications")}</h2>
                    <button onClick={markAllRead} className="text-xs font-medium text-brand hover:text-brand-dark">{t("nav.markAllRead")}</button>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.slice(0, 6).map((n) => (
                      <Link key={n.id} href="/app/notifications" onClick={() => setNotifOpen(false)} className="block border-b border-line px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800">
                        <p className="break-words text-sm font-medium text-slate-900">{n.title} {!n.read && <span className="ms-1 inline-block h-2 w-2 rounded-full bg-brand align-middle" />}</p>
                        <p className="mt-0.5 break-words text-xs leading-relaxed text-slate-500">{n.body}</p>
                        <p className="mt-1 text-[11px] text-slate-500">{n.time}</p>
                      </Link>
                    ))}
                  </div>
                  <Link href="/app/notifications" onClick={() => setNotifOpen(false)} className="block px-4 py-3 text-center text-sm font-medium text-brand hover:bg-slate-50 dark:hover:bg-slate-800">{t("nav.viewAllNotifications")}</Link>
                </div>
              )}
            </div>
            <div className="relative" ref={userRef}>
              <button onClick={() => { setUserOpen(!userOpen); setNotifOpen(false); }} className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label={t("shell.userMenu")} aria-expanded={userOpen} aria-haspopup="true" aria-controls="header-user-menu">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink-900 text-xs font-bold text-white">{(user?.name || t("nav.guestUser")).split(" ").map((w) => w[0]).slice(0, 2).join("")}</span>
                <span className="hidden text-start sm:block"><span className="block text-sm font-medium leading-tight text-slate-900">{user?.name || t("nav.guestUser")}</span><span className="block text-[11px] leading-tight text-slate-500">{t("nav.demoAccount")}</span></span>
                <ChevronDown className="hidden h-4 w-4 text-slate-500 sm:block" />
              </button>
              {userOpen && (
                <div id="header-user-menu" className="absolute end-0 mt-2 w-[min(92vw,14rem)] rounded-lg border border-line bg-white py-1 shadow-card">
                  <div className="border-b border-line px-4 py-3"><p className="text-sm font-semibold text-slate-900">{user?.name || t("nav.guestUser")}</p><p className="truncate text-xs text-slate-500">{user?.email || "guest@nigehban.pk"}</p></div>
                  <Link href="/app/settings" onClick={() => setUserOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"><User className="h-4 w-4" /> {t("nav.profileSettings")}</Link>
                  <Link href="/app/saved" onClick={() => setUserOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"><Bookmark className="h-4 w-4" /> {t("nav.saved")}</Link>
                  <button onClick={signOut} className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950"><LogOut className="h-4 w-4" /> {t("nav.signOut")}</button>
                </div>
              )}
            </div>
            </div>
          </div>
          {mobileSearchOpen && (
            <div className="border-t border-line px-4 py-2 md:hidden">
              <form onSubmit={doSearch} className="relative">
                <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input autoFocus value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("library.searchPlaceholder")} aria-label={t("library.searchAria")} className="h-10 w-full rounded-md border border-line bg-white ps-9 pe-3 text-sm placeholder:text-slate-500" />
              </form>
            </div>
          )}
        </header>
        {pathname !== "/app" && (
          <nav aria-label={t("shellUx.breadcrumb")} className="border-b border-line bg-white px-4 py-2.5 sm:px-6">
            <ol className="mx-auto flex max-w-7xl flex-wrap items-center gap-1.5 text-xs">
              <li><Link href="/app" className="font-medium text-brand hover:text-brand-dark">{t("nav.dashboard")}</Link></li>
              <li aria-hidden="true" className="text-slate-500">/</li>
              <li aria-current="page" className="font-medium text-slate-700">{title}</li>
            </ol>
          </nav>
        )}
        <main id="main-content" className={fillHeight ? "flex min-h-0 flex-1 flex-col px-4 py-4 sm:px-6" : "mx-auto max-w-7xl px-4 py-6 sm:px-6"}>
          {/* Page heading lives in the page content now, not in the header:
              the header's left zone is the search bar. On the dashboard this
              is the "Welcome back, Guest" greeting. The Ask chat page
              (fillHeight) keeps its own in-page hero and skips this. */}
          {!fillHeight && (
            <div className="mb-5">
              <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">{title}</h1>
              {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
            </div>
          )}
          {children}
        </main>
        {!fillHeight && (
          <footer className="border-t border-line px-6 py-4 text-xs text-slate-500">
            {t("brand.demoDisclaimer")}
          </footer>
        )}
      </div>
    </div>
  );
}

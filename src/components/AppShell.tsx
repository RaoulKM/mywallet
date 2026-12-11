"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import type { ReactNode } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { useAuth } from "@/lib/auth";
import { initials } from "@/lib/format";
import { IconClock, IconDown, IconHome, IconLogout, IconMoon, IconSafe, IconSearch, IconSend, IconSun, IconUser } from "./icons";
import { NotificationBell } from "./Notifications";
import { NotificationsProvider } from "@/lib/notifications";
import { useTheme } from "@/lib/theme";
import { LangSwitch, LogoMark, Wordmark } from "./brand";
import { cx } from "./ui";

export function Avatar({ size = 44, className }: { size?: number; className?: string }) {
  const { user } = useAuth();
  if (user?.avatar_url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={user.avatar_url} alt="" className={cx("shrink-0 rounded-2xl object-cover", className)} style={{ width: size, height: size }} />;
  }
  return (
    <span
      className={cx("flex shrink-0 items-center justify-center rounded-2xl bg-gold font-semibold text-forest", className)}
      style={{ width: size, height: size, fontSize: size * 0.32 }}
    >
      {initials(user?.first_name, user?.last_name)}
    </span>
  );
}

/** Light / dark switch on the dark bands (sidebar, page headers). */
export function ThemeButton({ className }: { className?: string }) {
  const { dark, toggle } = useTheme();
  const { t } = useI18n();
  const label = dark ? t("profile.themeLight") : t("profile.themeDark");
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={cx("flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white transition-colors hover:bg-white/20", className)}
    >
      {dark ? <IconSun size={19} /> : <IconMoon size={19} />}
    </button>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { t, locale } = useI18n();
  const { user, signOut } = useAuth();
  const { dark, toggle } = useTheme();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const active = (href: string) => (href.includes("?") ? false : pathname === href) || pathname.startsWith(href + "/") || (href === "/transfer" && pathname.startsWith("/transfers"));
  const today = new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Douala" }).format(new Date());

  const side = [
    { href: "/home", label: t("nav.home"), Icon: IconHome },
    { href: "/savings", label: t("nav.savingsLong"), Icon: IconSafe },
    { href: "/transfer", label: t("nav.transfers"), Icon: IconSend },
    { href: "/history", label: t("nav.history"), Icon: IconClock },
    { href: "/history?export=1", label: t("nav.statements"), Icon: IconDown },
    { href: "/profile", label: t("nav.profileLong"), Icon: IconUser },
  ];

  return (
    <NotificationsProvider>
      <div className="mw-themed min-h-dvh bg-ground text-ink lg:flex">
        {/* Desktop sidebar (light, as in the v2 web mockup) */}
        <aside className="sticky top-0 hidden h-dvh w-[248px] shrink-0 flex-col justify-between border-r border-line bg-surface px-4 py-6 lg:flex">
          <div className="flex flex-col gap-8">
            <Link href="/home" className="flex items-center gap-2.5 px-2">
              <LogoMark size={36} />
              <Wordmark className="text-[18px]" />
            </Link>
            <nav className="flex flex-col gap-0.5">
              {side.map(({ href, label, Icon }) => (
                <Link
                  key={href}
                  href={href}
                  aria-current={active(href) ? "page" : undefined}
                  className={cx(
                    "flex h-10 items-center gap-3 rounded-xl px-3 text-[14px] transition-colors",
                    active(href) ? "bg-brand-soft font-semibold text-brand-strong dark:text-white" : "font-medium text-muted hover:bg-field hover:text-ink",
                  )}
                >
                  <Icon size={18} className={active(href) ? "text-brand" : undefined} />
                  {label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex flex-col gap-3">
            <div className="wm-dark flex flex-col gap-2 rounded-[18px] p-4 text-white">
              <span className="text-[14px] font-semibold">{t("nav.appTitle")}</span>
              <span className="text-[12px] leading-snug text-mist">{t("nav.appText")}</span>
              <Link href="/#app" className="mt-1 inline-flex h-8 w-fit items-center rounded-full bg-gold px-3.5 text-[12.5px] font-semibold text-forest hover:bg-[#c8f06a]">
                {t("nav.appCta")}
              </Link>
            </div>
            <div className="flex items-center justify-between gap-2 px-1">
              <LangSwitch />
              <button
                type="button"
                onClick={toggle}
                aria-label={dark ? t("profile.themeLight") : t("profile.themeDark")}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-muted hover:bg-field hover:text-ink"
              >
                {dark ? <IconSun size={18} /> : <IconMoon size={18} />}
              </button>
            </div>
            <button
              onClick={() => signOut()}
              className="flex h-10 items-center gap-3 rounded-xl px-3 text-[14px] font-medium text-danger hover:bg-danger-soft"
            >
              <IconLogout size={18} />
              {t("nav.logout")}
            </button>
          </div>
        </aside>

        {/* Content */}
        <div className="flex min-w-0 flex-1 flex-col pb-28 lg:pb-0">
          {/* Desktop top bar: date + greeting, search, bell, avatar (v2 web mockup) */}
          <div className="hidden items-center justify-between gap-4 px-10 pt-6 lg:flex">
            <div className="flex flex-col leading-tight">
              <span className="text-[13px] capitalize text-muted">{today}</span>
              <span className="text-[21px] font-semibold">
                {pathname === "/home" ? t("home.hello", { name: user?.first_name ?? "" }) : (side.find((i) => active(i.href))?.label ?? t("home.hello", { name: user?.first_name ?? "" }))}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <form
                role="search"
                onSubmit={(e) => {
                  e.preventDefault();
                  router.push(`/history${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ""}`);
                }}
                className="flex h-11 w-[280px] items-center gap-2 rounded-xl border border-line bg-surface px-3.5 text-muted focus-within:border-brand xl:w-[320px]"
              >
                <IconSearch size={17} />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t("nav.search")}
                  aria-label={t("nav.search")}
                  className="min-w-0 flex-1 bg-transparent text-[13.5px] text-ink outline-none placeholder:text-muted"
                />
              </form>
              <NotificationBell />
              <Link href="/profile" aria-label={t("nav.profile")} title={user?.full_name}>
                <Avatar size={42} className="rounded-xl" />
              </Link>
            </div>
          </div>
          <main className="mx-auto w-full max-w-[1180px] flex-1 px-5 py-6 lg:px-10 lg:py-6">{children}</main>
        </div>

        {/* Mobile bottom nav with the floating "send" button */}
        <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 items-end border-t border-line bg-surface px-1 pb-[max(env(safe-area-inset-bottom),10px)] pt-2 lg:hidden">
          {[side[0], side[1]].map(({ href, Icon }, k) => (
            <Link
              key={href}
              href={href}
              aria-current={active(href) ? "page" : undefined}
              className={cx("flex flex-col items-center gap-1 py-1 text-[11px]", active(href) ? "font-semibold text-brand" : "font-medium text-muted")}
            >
              <Icon size={21} />
              {k === 0 ? t("nav.home") : t("nav.savings")}
            </Link>
          ))}
          <Link
            href="/transfer"
            aria-label={t("nav.transfer")}
            className="mx-auto -mt-8 flex h-[58px] w-[58px] items-center justify-center rounded-full border-4 border-ground bg-brand text-white shadow-[0_10px_24px_rgba(11,74,47,.35)]"
          >
            <IconSend size={23} />
          </Link>
          {[side[3], side[5]].map(({ href, Icon }, k) => (
            <Link
              key={href}
              href={href}
              aria-current={active(href) ? "page" : undefined}
              className={cx("flex flex-col items-center gap-1 py-1 text-[11px]", active(href) ? "font-semibold text-brand" : "font-medium text-muted")}
            >
              <Icon size={21} />
              {k === 0 ? t("nav.history") : t("nav.profile")}
            </Link>
          ))}
        </nav>
      </div>
    </NotificationsProvider>
  );
}

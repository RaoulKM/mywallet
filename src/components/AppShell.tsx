"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { useAuth } from "@/lib/auth";
import { initials } from "@/lib/format";
import { IconClock, IconHome, IconLogout, IconMoon, IconSafe, IconSend, IconSun, IconUser } from "./icons";
import { useTheme } from "@/lib/theme";
import { LangSwitch, LogoMark, Wordmark } from "./brand";
import { cx } from "./ui";

const NAV = [
  { href: "/home", key: "nav.home", Icon: IconHome },
  { href: "/savings", key: "nav.savings", Icon: IconSafe },
  { href: "/transfer", key: "nav.transfer", Icon: IconSend },
  { href: "/history", key: "nav.history", Icon: IconClock },
  { href: "/profile", key: "nav.profile", Icon: IconUser },
];

export function Avatar({ size = 44, className }: { size?: number; className?: string }) {
  const { user } = useAuth();
  if (user?.avatar_url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={user.avatar_url} alt="" className={cx("shrink-0 rounded-2xl object-cover", className)} style={{ width: size, height: size }} />;
  }
  return (
    <span
      className={cx("flex shrink-0 items-center justify-center rounded-2xl bg-gold font-extrabold text-forest", className)}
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
  const { t } = useI18n();
  const { user, signOut } = useAuth();
  const active = (href: string) => pathname === href || pathname.startsWith(href + "/") || (href === "/transfer" && pathname.startsWith("/transfers"));

  return (
    <div className="mw-themed min-h-dvh bg-surface text-ink lg:flex">
      {/* Desktop sidebar */}
      <aside className="wm-dark sticky top-0 hidden h-dvh w-[264px] shrink-0 flex-col justify-between px-5 py-7 text-white lg:flex">
        <div className="flex flex-col gap-9">
          <Link href="/home" className="flex items-center gap-3 px-2">
            <LogoMark size={44} />
            <Wordmark className="text-[20px] text-white" />
          </Link>
          <nav className="flex flex-col gap-1">
            {NAV.map(({ href, key, Icon }) => (
              <Link
                key={href}
                href={href}
                aria-current={active(href) ? "page" : undefined}
                className={cx(
                  "flex h-12 items-center gap-3 rounded-2xl px-4 text-[15px] font-semibold transition-colors",
                  active(href) ? "bg-white text-forest" : "text-white/80 hover:bg-white/10 hover:text-white",
                )}
              >
                <Icon size={21} className={active(href) ? "text-brand" : undefined} />
                {t(key)}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <LangSwitch dark />
            <ThemeButton />
          </div>
          <div className="flex items-center gap-3 rounded-2xl bg-white/8 p-3">
            <Avatar size={40} />
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-[14px] font-bold">{user?.full_name}</span>
              <span className="truncate text-[12px] text-mist">MoMo</span>
            </div>
            <button
              onClick={() => signOut()}
              aria-label={t("nav.logout")}
              title={t("nav.logout")}
              className="flex h-10 w-10 items-center justify-center rounded-xl text-white/80 hover:bg-white/10 hover:text-white"
            >
              <IconLogout size={19} />
            </button>
          </div>
        </div>
      </aside>

      {/* Content */}
      <div className="wm-light flex min-w-0 flex-1 flex-col pb-24 lg:pb-0">
        <main className="mx-auto w-full max-w-[1040px] flex-1 px-5 py-6 lg:px-10 lg:py-10">{children}</main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-40 flex justify-around border-t border-line bg-surface px-1.5 pb-[max(env(safe-area-inset-bottom),12px)] pt-2 lg:hidden">
        {NAV.map(({ href, key, Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={active(href) ? "page" : undefined}
            className={cx("flex min-w-16 flex-col items-center gap-1 py-1 text-[11.5px]", active(href) ? "font-bold text-brand" : "font-medium text-muted")}
          >
            <span className={cx("flex h-[30px] w-[50px] items-center justify-center rounded-full", active(href) && "bg-brand-soft")}>
              <Icon size={21} />
            </span>
            {t(key)}
          </Link>
        ))}
      </nav>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { api } from "@/lib/api";
import { date } from "@/lib/format";
import { notificationHref, useNotifications } from "@/lib/notifications";
import type { AppNotification, NotificationPage } from "@/lib/types";
import {
  IconAlert,
  IconBell,
  IconCheck,
  IconDown,
  IconFingerprint,
  IconLock,
  IconRefund,
  IconShield,
  IconTarget,
  IconUnlock,
  IconUp,
  IconX,
} from "./icons";
import { cx } from "./ui";

const icons = {
  check: IconCheck,
  download: IconDown,
  x: IconX,
  refresh: IconRefund,
  alert: IconAlert,
  upload: IconUp,
  unlock: IconUnlock,
  target: IconTarget,
  shield: IconShield,
  fingerprint: IconFingerprint,
  key: IconLock,
  bell: IconBell,
};

const tones = {
  success: "bg-brand-soft text-brand",
  danger: "bg-danger-soft text-danger",
  info: "bg-info-soft text-info",
  warning: "bg-gold-soft text-gold-ink",
  lime: "bg-gold-soft text-gold-ink",
};

/** "17:52" today, "Tue." this week, otherwise a short date. */
export function notifTime(iso: string, locale: "en" | "fr") {
  const d = new Date(iso);
  const now = new Date();
  const days = Math.floor((now.setHours(0, 0, 0, 0) - new Date(iso).setHours(0, 0, 0, 0)) / 86_400_000);
  if (days <= 0) return date(iso, locale, { hour: "2-digit", minute: "2-digit" });
  if (days < 7) return date(iso, locale, { weekday: "short" });
  return date(d.toISOString(), locale, { day: "numeric", month: "short" });
}

export function NotificationRow({ n, onOpen, compact }: { n: AppNotification; onOpen?: (n: AppNotification) => void; compact?: boolean }) {
  const { locale } = useI18n();
  const Icon = icons[n.icon] ?? IconBell;
  const href = notificationHref(n);
  const body = (
    <>
      <span className={cx("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", tones[n.tone] ?? tones.info)}>
        <Icon size={18} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-baseline justify-between gap-3">
          <span className={cx("truncate text-[14px]", n.read ? "font-medium" : "font-semibold")}>{n.title}</span>
          <span className="shrink-0 text-[11.5px] text-muted">{notifTime(n.created_at, locale)}</span>
        </span>
        <span className={cx("text-[12.5px] leading-snug text-muted", compact && "line-clamp-2")}>{n.body}</span>
      </span>
      <span className={cx("mt-1.5 h-2 w-2 shrink-0 rounded-full", n.read ? "bg-transparent" : "bg-brand")} aria-hidden />
    </>
  );
  const cls = "flex items-start gap-3 rounded-2xl px-3 py-3 text-left transition-colors hover:bg-field";
  return href ? (
    <Link href={href} onClick={() => onOpen?.(n)} className={cls}>
      {body}
    </Link>
  ) : (
    <button type="button" onClick={() => onOpen?.(n)} className={cx(cls, "w-full")}>
      {body}
    </button>
  );
}

/** Marks as read on the API and in the badge. */
export function useMarkRead() {
  const { setUnread } = useNotifications();
  return (n: AppNotification) => {
    if (n.read) return;
    api
      .post<{ unread_count: number }>(`/notifications/${n.id}/read`)
      .then((r) => setUnread(r.unread_count))
      .catch(() => {});
  };
}

/** Bell with unread badge; on desktop it opens a short list, "See all" goes to /notifications. */
export function NotificationBell({ dark, className }: { dark?: boolean; className?: string }) {
  const { t } = useI18n();
  const { unread } = useNotifications();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<AppNotification[] | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const markRead = useMarkRead();

  useEffect(() => {
    if (!open) return;
    api
      .get<NotificationPage>("/notifications?per_page=6")
      .then((r) => setItems(r.data))
      .catch(() => setItems([]));
    const onDoc = (e: MouseEvent) => box.current && !box.current.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const btn = cx(
    "relative flex h-10 w-10 items-center justify-center rounded-xl transition-colors",
    dark ? "bg-white/14 text-white hover:bg-white/22" : "border border-line bg-surface text-ink hover:bg-field",
    className,
  );
  const badge = unread > 0 && (
    <span className={cx("absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[10.5px] font-semibold", dark ? "bg-gold text-forest" : "bg-brand text-white")}>
      {unread > 9 ? "9+" : unread}
    </span>
  );
  const label = t("notif.title") + (unread ? ` (${unread})` : "");

  return (
    <div ref={box} className="relative">
      {/* Mobile: straight to the page. Desktop: dropdown. */}
      <Link href="/notifications" aria-label={label} className={cx(btn, "lg:hidden")}>
        <IconBell size={19} />
        {badge}
      </Link>
      <button type="button" aria-label={label} aria-expanded={open} onClick={() => setOpen((o) => !o)} className={cx(btn, "hidden lg:flex")}>
        <IconBell size={19} />
        {badge}
      </button>
      {open && (
        <div className="mw-menu mw-themed absolute right-0 top-12 z-50 flex w-[380px] flex-col rounded-[20px] border border-line bg-surface p-2 text-ink shadow-[0_24px_60px_rgba(11,74,47,.18)]">
          <div className="flex items-center justify-between px-3 pb-1 pt-2">
            <span className="text-[15px] font-semibold">{t("notif.title")}</span>
            {unread > 0 && <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11.5px] font-semibold text-brand">{t("notif.unreadN", { n: unread })}</span>}
          </div>
          <div className="flex max-h-[420px] flex-col overflow-y-auto">
            {items === null ? (
              <div className="flex flex-col gap-2 p-3">
                {[0, 1, 2].map((k) => (
                  <div key={k} className="mw-skel h-12" />
                ))}
              </div>
            ) : items.length === 0 ? (
              <p className="px-3 py-8 text-center text-[13.5px] text-muted">{t("notif.empty")}</p>
            ) : (
              items.map((n) => (
                <NotificationRow
                  key={n.id}
                  n={n}
                  compact
                  onOpen={(x) => {
                    markRead(x);
                    setOpen(false);
                  }}
                />
              ))
            )}
          </div>
          <Link href="/notifications" onClick={() => setOpen(false)} className="mt-1 rounded-xl py-2.5 text-center text-[13.5px] font-semibold text-brand hover:bg-brand-soft">
            {t("notif.seeAll")}
          </Link>
        </div>
      )}
    </div>
  );
}

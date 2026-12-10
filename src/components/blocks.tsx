"use client";

import Link from "next/link";
import { useI18n } from "@/i18n/I18nProvider";
import { date, dateTime, money } from "@/lib/format";
import type { HistoryItem, SavingsAccount } from "@/lib/types";
import { IconDown, IconIn, IconLock, IconSend, IconUnlock, IconUp } from "./icons";
import { Alert, Button, cx, StatusBadge } from "./ui";

export function SavingsCard({ s, hidden }: { s: SavingsAccount; hidden?: boolean }) {
  const { t, locale } = useI18n();
  const locked = s.type === "bloquee";
  return (
    <Link
      href={`/savings/${s.id}`}
      className="flex flex-col gap-2.5 rounded-[20px] border border-line bg-surface p-4 transition-shadow hover:shadow-[0_8px_24px_rgba(6,47,30,.08)]"
    >
      <span className={cx("flex items-center gap-1.5 text-[12px] font-semibold", locked ? "text-gold-ink" : "text-brand")}>
        {locked && s.is_locked ? <IconLock size={14} /> : <IconUnlock size={14} />}
        {locked ? t("savings.bloquee") : t("savings.libre")}
        {s.status === "closed" && <span className="ml-auto rounded-full bg-field px-2 py-0.5 text-muted">{t("savings.closed")}</span>}
      </span>
      <span className="line-clamp-2 text-[15px] leading-snug font-semibold break-words">{s.name}</span>
      <span className="num text-[20px] font-extrabold">{hidden ? "••••••" : money(s.balance, locale, s.currency)}</span>
      {s.goal_amount ? (
        <span className="flex flex-col gap-1.5">
          <span className="h-1.5 overflow-hidden rounded-full bg-gold-soft">
            <span className="block h-full rounded-full bg-gold" style={{ width: `${Math.min(100, s.progress_percent ?? 0)}%` }} />
          </span>
          <span className="text-[12px] text-muted">{t("savings.goalOf", { p: s.progress_percent ?? 0, goal: money(s.goal_amount, locale, s.currency) })}</span>
        </span>
      ) : (
        <span className="text-[12px] text-muted">
          {locked && s.unlock_date
            ? s.is_locked
              ? t("savings.bloqueeHint", { date: date(s.unlock_date, locale) })
              : t("savings.unlocked")
            : t("savings.libreHint")}
        </span>
      )}
    </Link>
  );
}

const typeIcon = {
  deposit: { Icon: IconUp, cls: "bg-brand-soft text-brand" },
  withdrawal: { Icon: IconDown, cls: "bg-field text-ink" },
  transfer_out: { Icon: IconSend, cls: "bg-gold-soft text-gold-ink" },
  transfer_in: { Icon: IconIn, cls: "bg-brand-soft text-brand" },
};

export function itemHref(i: Pick<HistoryItem, "type" | "reference">) {
  return i.type === "transfer_out" || i.type === "transfer_in" ? `/transfers/${i.reference}` : `/operations/${i.reference}`;
}

export function HistoryRow({ item }: { item: HistoryItem }) {
  const { locale } = useI18n();
  const { Icon, cls } = typeIcon[item.type];
  // Money leaving savings back to MoMo, or arriving from another user, shows as +; deposits into savings show as + too (they grow the savings).
  const positive = item.type === "deposit" || item.type === "transfer_in";
  return (
    <Link href={itemHref(item)} className="flex items-center gap-3 rounded-2xl px-2 py-2.5 hover:bg-field">
      <span className={cx("flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl", cls)}>
        <Icon size={20} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-[14.5px] font-semibold">{item.label}</span>
        <span className="text-[12.5px] text-muted">{dateTime(item.created_at, locale)}</span>
      </span>
      <span className="flex shrink-0 flex-col items-end gap-1">
        <span className={cx("num text-[15px] font-bold whitespace-nowrap", positive ? "text-brand" : "text-ink")}>
          {positive ? "+" : "−"}
          {money(item.amount, locale, item.currency)}
        </span>
        {item.status !== "successful" && <StatusBadge status={item.status} />}
      </span>
    </Link>
  );
}

/** One shimmering placeholder block. */
export function Skel({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cx("mw-skel block", className)} />;
}

function SkelRows({ n = 6 }: { n?: number }) {
  return (
    <div className="flex flex-col">
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 py-2.5" style={{ opacity: 1 - i * 0.12 }}>
          <Skel className="h-11 w-11 shrink-0 rounded-2xl" />
          <span className="flex flex-1 flex-col gap-2">
            <Skel className="h-3.5 w-3/5" />
            <Skel className="h-3 w-2/5" />
          </span>
          <Skel className="h-4 w-20" />
        </div>
      ))}
    </div>
  );
}

function SkelBand({ tall }: { tall?: boolean }) {
  return (
    <div className={cx("wm-dark -mx-5 -mt-6 flex flex-col gap-4 rounded-b-[28px] px-5 pb-6 pt-5 lg:mx-0 lg:mt-0 lg:rounded-[28px] lg:px-8 lg:py-7", tall && "pb-8")}>
      <span className="mw-skel block h-6 w-44 !bg-white/10" />
      <span className="mw-skel block h-3.5 w-64 max-w-full !bg-white/10" />
      {tall && <span className="mw-skel mt-3 block h-10 w-56 !bg-white/10" />}
    </div>
  );
}

/**
 * Page-shaped placeholders shown while data loads, so the screen keeps its layout
 * instead of flashing a spinner. The full-screen logo loader is kept for app start-up.
 */
export function Loading({ variant = "list" }: { variant?: "list" | "cards" | "home" | "form" | "detail" | "page-list" }) {
  const { t } = useI18n();
  const body =
    variant === "home" ? (
      <div className="flex flex-col gap-6">
        <SkelBand tall />
        <div className="grid grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <span key={i} className="flex flex-col items-center gap-2">
              <Skel className="h-14 w-14 rounded-2xl" />
              <Skel className="h-3 w-12" />
            </span>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Skel className="h-36 rounded-[20px]" />
          <Skel className="h-36 rounded-[20px]" />
        </div>
        <SkelRows n={4} />
      </div>
    ) : variant === "cards" ? (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex flex-col gap-3 rounded-[20px] border border-line p-4">
            <Skel className="h-3 w-20" />
            <Skel className="h-4 w-3/4" />
            <Skel className="h-6 w-1/2" />
            <Skel className="h-1.5 w-full rounded-full" />
          </div>
        ))}
      </div>
    ) : variant === "form" ? (
      <div className="flex flex-col gap-5 rounded-[20px] border border-line p-5 sm:p-7">
        {[0, 1, 2].map((i) => (
          <span key={i} className="flex flex-col gap-2">
            <Skel className="h-3 w-28" />
            <Skel className={cx("w-full rounded-2xl", i === 1 ? "h-16" : "h-[52px]")} />
          </span>
        ))}
        <Skel className="h-[52px] w-full rounded-2xl" />
      </div>
    ) : variant === "detail" ? (
      <div className="flex flex-col gap-6">
        <SkelBand />
        <div className="flex flex-col items-center gap-3 py-4">
          <Skel className="h-20 w-20 rounded-full" />
          <Skel className="h-5 w-48" />
          <Skel className="h-3.5 w-64 max-w-full" />
        </div>
        <div className="flex flex-col gap-4 rounded-[20px] border border-line p-5">
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} className="flex justify-between gap-4">
              <Skel className="h-3.5 w-24" />
              <Skel className="h-3.5 w-32" />
            </span>
          ))}
        </div>
      </div>
    ) : variant === "page-list" ? (
      <div className="flex flex-col gap-6">
        <SkelBand tall />
        <SkelRows />
      </div>
    ) : (
      <SkelRows />
    );
  return (
    <div role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">{t("common.loading")}</span>
      {body}
    </div>
  );
}

export function LoadError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const { t, errorMessage } = useI18n();
  return (
    <div className="flex flex-col items-start gap-3 py-6">
      <Alert>{errorMessage(error)}</Alert>
      <Button variant="secondary" onClick={onRetry}>
        {t("common.retry")}
      </Button>
    </div>
  );
}

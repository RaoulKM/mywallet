"use client";

import Link from "next/link";
import { useI18n } from "@/i18n/I18nProvider";
import { date, dateTime, money } from "@/lib/format";
import type { HistoryItem, SavingsAccount } from "@/lib/types";
import { IconDown, IconIn, IconLock, IconSend, IconUnlock, IconUp } from "./icons";
import { Alert, Button, cx, Spinner, StatusBadge } from "./ui";

export function SavingsCard({ s, hidden }: { s: SavingsAccount; hidden?: boolean }) {
  const { t, locale } = useI18n();
  const locked = s.type === "bloquee";
  return (
    <Link
      href={`/savings/${s.id}`}
      className="flex flex-col gap-2.5 rounded-[20px] border border-line bg-white p-4 transition-shadow hover:shadow-[0_8px_24px_rgba(6,47,30,.08)]"
    >
      <span className={cx("flex items-center gap-1.5 text-[12px] font-semibold", locked ? "text-gold-ink" : "text-brand")}>
        {locked && s.is_locked ? <IconLock size={14} /> : <IconUnlock size={14} />}
        {locked ? t("savings.bloquee") : t("savings.libre")}
        {s.status === "closed" && <span className="ml-auto rounded-full bg-field px-2 py-0.5 text-muted">{t("savings.closed")}</span>}
      </span>
      <span className="truncate text-[15px] font-semibold">{s.name}</span>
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
      <span className="flex flex-col items-end gap-1">
        <span className={cx("num text-[15px] font-bold", positive ? "text-brand" : "text-ink")}>
          {positive ? "+" : "−"}
          {money(item.amount, locale, item.currency)}
        </span>
        {item.status !== "successful" && <StatusBadge status={item.status} />}
      </span>
    </Link>
  );
}

export function Loading() {
  const { t } = useI18n();
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-muted" role="status">
      <Spinner className="h-6 w-6 text-brand" />
      {t("common.loading")}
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

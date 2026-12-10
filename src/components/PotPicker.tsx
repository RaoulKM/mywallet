"use client";

import { useI18n } from "@/i18n/I18nProvider";
import { date, money } from "@/lib/format";
import type { SavingsAccount } from "@/lib/types";
import { IconLock, IconUnlock } from "./icons";
import { cx } from "./ui";

export function PotPicker({
  pots,
  value,
  onChange,
  label,
  disabledIds = [],
}: {
  pots: SavingsAccount[];
  value: string;
  onChange: (id: string) => void;
  label: string;
  disabledIds?: string[];
}) {
  const { t, locale } = useI18n();
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1.5 text-[13px] font-semibold text-muted">{label}</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {pots.map((p) => {
          const disabled = disabledIds.includes(p.id);
          const locked = p.type === "bloquee" && p.is_locked;
          return (
            <label
              key={p.id}
              className={cx(
                "flex items-center gap-3 rounded-2xl border-[1.5px] p-3.5 transition-colors",
                disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
                value === p.id ? "border-brand bg-brand-soft/50" : "border-line hover:border-brand/40",
              )}
            >
              <input type="radio" name="pot" className="sr-only" checked={value === p.id} disabled={disabled} onChange={() => onChange(p.id)} />
              <span
                className={cx(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                  p.type === "bloquee" ? "bg-gold-soft text-gold-ink" : "bg-brand-soft text-brand",
                )}
              >
                {locked ? <IconLock size={18} /> : <IconUnlock size={18} />}
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-[14.5px] font-bold">{p.name}</span>
                <span className="num text-[13px] text-muted">
                  {money(p.balance, locale, p.currency)}
                  {locked && p.unlock_date ? ` · ${t("savings.unlockOn", { date: date(p.unlock_date, locale) })}` : ""}
                </span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/** Reads ?pot= from the address bar once (avoids a Suspense boundary for useSearchParams). */
export function initialPot() {
  if (typeof window === "undefined") return "";
  return new URLSearchParams(window.location.search).get("pot") ?? "";
}

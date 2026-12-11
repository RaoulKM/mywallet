"use client";

import { useState } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { ApiError } from "@/lib/api";
import { todayIso } from "@/lib/format";
import type { SavingsAccount, SavingsType } from "@/lib/types";
import { IconLock, IconUnlock } from "./icons";
import { Alert, AmountInput, Button, cx, TextInput, Toggle } from "./ui";

export interface SavingsFormValues {
  name: string;
  type: SavingsType;
  unlock_date: string;
  goal_amount: string;
  auto_deposit_enabled: boolean;
  auto_deposit_amount: string;
  auto_deposit_day: string;
  initial_deposit: string;
}

export function SavingsForm({
  initial,
  onSubmit,
  submitLabel,
  compact,
}: {
  /** Short version (side panel): name, type, date, goal. Auto-deposit stays on the full page. */
  compact?: boolean;
  initial?: SavingsAccount;
  onSubmit: (v: SavingsFormValues) => Promise<void>;
  submitLabel: string;
}) {
  const { t, errorMessage } = useI18n();
  const editing = !!initial;
  const [v, setV] = useState<SavingsFormValues>({
    name: initial?.name ?? "",
    type: initial?.type ?? "libre",
    unlock_date: initial?.unlock_date ?? "",
    goal_amount: initial?.goal_amount ? String(initial.goal_amount) : "",
    auto_deposit_enabled: initial?.auto_deposit.enabled ?? false,
    auto_deposit_amount: initial?.auto_deposit.amount ? String(initial.auto_deposit.amount) : "",
    auto_deposit_day: initial?.auto_deposit.day ? String(initial.auto_deposit.day) : "",
    initial_deposit: "",
  });
  const [fields, setFields] = useState<Record<string, string[]>>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const set = <K extends keyof SavingsFormValues>(k: K, val: SavingsFormValues[K]) => {
    setV((s) => ({ ...s, [k]: val }));
    setFields((f) => ({ ...f, [k]: [] }));
  };
  const fe = (k: string) => fields[k]?.[0];

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await onSubmit(v);
    } catch (err) {
      if (err instanceof ApiError) setFields(err.fields);
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  const types: { value: SavingsType; title: string; desc: string; Icon: typeof IconLock }[] = [
    { value: "libre", title: t("savings.libre"), desc: t("savings.form.libreDesc"), Icon: IconUnlock },
    { value: "bloquee", title: t("savings.bloquee"), desc: t("savings.form.bloqueeDesc"), Icon: IconLock },
  ];

  return (
    <form onSubmit={submit} className={cx("flex flex-col", compact ? "gap-4" : "gap-5")}>
      <TextInput
        label={t("savings.form.name")}
        placeholder={t("savings.form.namePlaceholder")}
        value={v.name}
        onChange={(e) => set("name", e.target.value)}
        required
        maxLength={80}
        error={fe("name")}
      />

      {!editing && (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1.5 text-[13px] font-semibold text-muted">{t("savings.form.type")}</legend>
          <div className={cx("grid gap-2.5", compact ? "grid-cols-2" : "sm:grid-cols-2")}>
            {types.map(({ value, title, desc, Icon }) => (
              <label
                key={value}
                className={cx(
                  "flex cursor-pointer gap-3 rounded-2xl border-[1.5px] transition-colors",
                  compact ? "px-3 py-2.5" : "p-4",
                  v.type === value ? "border-brand bg-brand-soft/50" : "border-line hover:border-brand/40",
                )}
              >
                <input type="radio" name="type" value={value} checked={v.type === value} onChange={() => set("type", value)} className="sr-only" />
                {!compact && (
                  <span
                    className={cx(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                      value === "bloquee" ? "bg-gold-soft text-gold-ink" : "bg-brand-soft text-brand",
                    )}
                  >
                    <Icon size={20} />
                  </span>
                )}
                <span className="flex flex-col">
                  <span className={cx("font-bold", compact ? "text-[13.5px]" : "text-[15px]")}>{title}</span>
                  <span className={cx("text-muted", compact ? "text-[12px]" : "text-[13px]")}>{compact ? t(`savings.form.${value}Short`) : desc}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {v.type === "bloquee" && (
        <TextInput
          label={t("savings.form.unlockDate")}
          type="date"
          min={editing && initial?.unlock_date ? initial.unlock_date : todayIso(1)}
          value={v.unlock_date}
          onChange={(e) => set("unlock_date", e.target.value)}
          required
          hint={compact ? undefined : t("savings.form.unlockDateHint")}
          error={fe("unlock_date")}
        />
      )}

      <AmountInput
        label={`${t("savings.form.goalAmount")} (${t("common.optional")})`}
        value={v.goal_amount}
        onChange={(x) => set("goal_amount", x)}
        error={fe("goal_amount")}
      />

      {!compact && (
      <div className="flex flex-col gap-4 rounded-2xl border border-line p-4">
        <Toggle
          checked={v.auto_deposit_enabled}
          onChange={(x) => set("auto_deposit_enabled", x)}
          label={t("savings.form.autoDeposit")}
          description={t("savings.form.autoDepositDesc")}
        />
        {v.auto_deposit_enabled && (
          <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,160px)]">
            <AmountInput
              label={t("savings.form.autoAmount")}
              value={v.auto_deposit_amount}
              onChange={(x) => set("auto_deposit_amount", x)}
              error={fe("auto_deposit_amount")}
            />
            <TextInput
              label={t("savings.form.autoDay")}
              type="number"
              min={1}
              max={28}
              value={v.auto_deposit_day}
              onChange={(e) => set("auto_deposit_day", e.target.value)}
              required
              error={fe("auto_deposit_day")}
              className="h-[64px] text-[22px]"
            />
          </div>
        )}
      </div>
      )}

      {!editing && !compact && (
        <AmountInput
          label={`${t("savings.form.initialDeposit")} (${t("common.optional")})`}
          value={v.initial_deposit}
          onChange={(x) => set("initial_deposit", x)}
          hint={t("savings.form.initialDepositHint")}
          error={fe("initial_deposit")}
        />
      )}

      {error && <Alert>{error}</Alert>}
      <Button type="submit" loading={loading}>
        {submitLabel}
      </Button>
    </form>
  );
}

/** Body for POST /savings and PATCH /savings/{id}. */
export function savingsPayload(v: SavingsFormValues, editing: boolean) {
  const num = (s: string) => (s ? Number(s) : null);
  const body: Record<string, unknown> = {
    name: v.name.trim(),
    goal_amount: num(v.goal_amount),
    auto_deposit_enabled: v.auto_deposit_enabled,
    auto_deposit_amount: v.auto_deposit_enabled ? num(v.auto_deposit_amount) : null,
    auto_deposit_day: v.auto_deposit_enabled ? num(v.auto_deposit_day) : null,
  };
  if (!editing) {
    body.type = v.type;
    body.unlock_date = v.type === "bloquee" ? v.unlock_date : null;
    if (v.initial_deposit) body.initial_deposit = Number(v.initial_deposit);
  } else if (v.type === "bloquee" && v.unlock_date) {
    body.unlock_date = v.unlock_date;
  }
  return body;
}

"use client";

import { FormArt } from "@/components/Illustrations";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LoadError, Loading } from "@/components/blocks";
import { IconLock } from "@/components/icons";
import { PinConfirm } from "@/components/PinConfirm";
import { initialPot, PotPicker } from "@/components/PotPicker";
import { Alert, AmountInput, Button, Card, EmptyState, PageHeader, Row } from "@/components/ui";
import { useI18n } from "@/i18n/I18nProvider";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { date, money, phone as fmtPhone } from "@/lib/format";
import type { SavingsAccount, SavingsTransaction } from "@/lib/types";
import { useApi } from "@/lib/useApi";

export default function WithdrawPage() {
  const { t, locale } = useI18n();
  const { user } = useAuth();
  const router = useRouter();
  const { data, error, loading, reload } = useApi<{ data: SavingsAccount[] }>("/savings");
  const pots = (data?.data ?? []).filter((p) => p.status === "active");
  const withdrawable = pots.filter((p) => p.can_withdraw);
  const [pot, setPot] = useState("");
  const [amount, setAmount] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!pot && withdrawable.length) {
      const wanted = initialPot();
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPot(withdrawable.some((p) => p.id === wanted) ? wanted : withdrawable[0].id);
    }
  }, [withdrawable, pot]);

  const selected = pots.find((p) => p.id === pot);
  const tooMuch = selected && amount ? Number(amount) > selected.balance : false;
  const locked = user?.sensitive_ops_locked_until;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("withdraw.title")} subtitle={t("withdraw.subtitle", { phone: fmtPhone(user?.phone) })} back="/home" />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-6">
          {locked && (
            <Alert kind="warning">
              {t("profile.securityLock", { date: date(locked, locale, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) })}
            </Alert>
          )}
          {loading && !data ? (
            <Loading variant="form" />
          ) : error && !data ? (
            <LoadError error={error} onRetry={reload} />
          ) : withdrawable.length === 0 ? (
            <EmptyState icon={<IconLock size={26} />} title={t("withdraw.noWithdrawable")} />
          ) : (
            <Card className="p-5 sm:p-7">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (amount && !tooMuch) setConfirming(true);
                }}
                className="flex flex-col gap-5"
              >
                <PotPicker
                  pots={pots}
                  value={pot}
                  onChange={setPot}
                  label={t("withdraw.pot")}
                  disabledIds={pots.filter((p) => !p.can_withdraw).map((p) => p.id)}
                />
                <AmountInput
                  label={t("withdraw.amount")}
                  value={amount}
                  onChange={setAmount}
                  error={tooMuch ? t("errors.INSUFFICIENT_BALANCE") : undefined}
                  hint={
                    selected && (
                      <span className="flex items-center justify-between gap-2">
                        {t("withdraw.max", { amount: money(selected.balance, locale) })}
                        <button type="button" className="font-bold text-brand" onClick={() => setAmount(String(Math.floor(selected.balance)))}>
                          {t("withdraw.all")}
                        </button>
                      </span>
                    )
                  }
                />
                {err && <Alert>{err}</Alert>}
                <Button type="submit" disabled={!amount || tooMuch || !!locked}>
                  {t("withdraw.submit", { amount: amount ? money(Number(amount), locale) : "" })}
                </Button>
              </form>
            </Card>
          )}
          <PinConfirm
            open={confirming}
            onClose={() => setConfirming(false)}
            summary={
              selected && (
                <div className="rounded-2xl bg-field px-4 py-1">
                  <Row label={t("withdraw.pot")}>{selected.name}</Row>
                  <Row label={t("common.amount")}>{money(Number(amount), locale)}</Row>
                  <Row label="MoMo">{fmtPhone(user?.phone)}</Row>
                </div>
              )
            }
            onConfirm={async (pin) => {
              setErr("");
              const res = await api.post<{ data: SavingsTransaction }>(`/savings/${pot}/withdrawals`, { amount: Number(amount), pin });
              router.push(`/operations/${res.data.reference}`);
            }}
          />
        </div>
        <FormArt kind="withdraw" />
      </div>
    </div>
  );
}

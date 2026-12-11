"use client";

import { FormArt } from "@/components/Illustrations";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LoadError, Loading } from "@/components/blocks";
import { IconPhone, IconPlus, IconSafe } from "@/components/icons";
import { initialPot, PotPicker } from "@/components/PotPicker";
import { Alert, AmountInput, Button, ButtonLink, Card, EmptyState, PageHeader } from "@/components/ui";
import { useI18n } from "@/i18n/I18nProvider";
import { api } from "@/lib/api";
import { money } from "@/lib/format";
import type { SavingsAccount, SavingsTransaction } from "@/lib/types";
import { useApi } from "@/lib/useApi";

export default function DepositPage() {
  const { t, locale, errorMessage } = useI18n();
  const router = useRouter();
  const { data, error, loading, reload } = useApi<{ data: SavingsAccount[] }>("/savings");
  const pots = (data?.data ?? []).filter((p) => p.status === "active");
  const [pot, setPot] = useState("");
  const [amount, setAmount] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!pot && pots.length) {
      const wanted = initialPot();
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPot(pots.some((p) => p.id === wanted) ? wanted : pots[0].id);
    }
  }, [pots, pot]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!pot || !amount) return;
    setBusy(true);
    setErr("");
    try {
      const res = await api.post<{ data: SavingsTransaction }>(`/savings/${pot}/deposits`, { amount: Number(amount) });
      router.push(`/operations/${res.data.reference}`);
    } catch (e2) {
      setErr(errorMessage(e2));
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("deposit.title")} subtitle={t("deposit.subtitle")} back="/home" />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-6">
          {loading && !data ? (
            <Loading variant="form" />
          ) : error && !data ? (
            <LoadError error={error} onRetry={reload} />
          ) : pots.length === 0 ? (
            <EmptyState
              icon={<IconSafe size={26} />}
              title={t("home.noSavings")}
              text={t("home.noSavingsText")}
              action={
                <ButtonLink href="/savings/new">
                  <IconPlus size={18} />
                  {t("home.createSavings")}
                </ButtonLink>
              }
            />
          ) : (
            <Card className="p-5 sm:p-7">
              <form onSubmit={submit} className="flex flex-col gap-5">
                <PotPicker pots={pots} value={pot} onChange={setPot} label={t("deposit.pot")} />
                <AmountInput label={t("deposit.amount")} value={amount} onChange={setAmount} autoFocus hint={t("deposit.min", { min: money(100, locale) })} />
                <div className="flex flex-wrap gap-2">
                  {[5000, 10000, 25000, 50000].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setAmount(String(v))}
                      className="h-9 rounded-full border border-line px-3.5 text-[13px] font-semibold hover:border-brand/40"
                    >
                      {money(v, locale)}
                    </button>
                  ))}
                </div>
                <Alert kind="info">
                  <span className="flex items-start gap-2">
                    <IconPhone size={16} className="mt-0.5 shrink-0" />
                    {t("approve.before")}
                  </span>
                </Alert>
                {err && <Alert>{err}</Alert>}
                <Button type="submit" loading={busy} disabled={!amount || !pot}>
                  {t("deposit.submit", { amount: amount ? money(Number(amount), locale) : "" })}
                </Button>
              </form>
            </Card>
          )}
        </div>
        <FormArt kind="deposit" />
      </div>
    </div>
  );
}

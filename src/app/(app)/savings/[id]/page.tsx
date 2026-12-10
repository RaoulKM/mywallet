"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { LoadError, Loading } from "@/components/blocks";
import { IconDown, IconEdit, IconLock, IconRepeat, IconTarget, IconUnlock, IconUp } from "@/components/icons";
import { SavingsForm, savingsPayload } from "@/components/SavingsForm";
import { Alert, Button, ButtonLink, Card, cx, Modal, PageHeader, StatusBadge } from "@/components/ui";
import { useI18n } from "@/i18n/I18nProvider";
import { api } from "@/lib/api";
import { date, dateTime, money } from "@/lib/format";
import type { SavingsAccount } from "@/lib/types";
import { useApi } from "@/lib/useApi";
import { useBalanceLock } from "@/lib/balanceLock";
import { BalanceEye } from "@/components/BalanceEye";

export default function SavingsDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { t, locale, errorMessage } = useI18n();
  const { mask } = useBalanceLock();
  const router = useRouter();
  const { data, error, loading, reload, setData } = useApi<{ data: SavingsAccount }>(`/savings/${id}`);
  const [editing, setEditing] = useState(false);
  const [closing, setClosing] = useState(false);
  const [closeError, setCloseError] = useState("");
  const [busy, setBusy] = useState(false);

  if (loading && !data) return <Loading variant="detail" />;
  if (error && !data) return <LoadError error={error} onRetry={reload} />;
  if (!data) return null;
  const s = data.data;
  const bloquee = s.type === "bloquee";
  const active = s.status === "active";

  async function close() {
    setBusy(true);
    setCloseError("");
    try {
      await api.del(`/savings/${s.id}`);
      router.replace("/savings");
    } catch (e) {
      setCloseError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={s.name}
        back="/savings"
        action={
          active && (
            <Button variant="glass" className="h-11 px-4" onClick={() => setEditing(true)} aria-label={t("savings.edit")}>
              <IconEdit size={17} />
              <span className="hidden sm:inline">{t("savings.edit")}</span>
            </Button>
          )
        }
      >
        <section className="flex flex-col gap-4">
          <span className="flex items-center gap-2 text-[13px] font-semibold text-gold">
            {bloquee && s.is_locked ? <IconLock size={16} /> : <IconUnlock size={16} />}
            {bloquee ? t("savings.bloquee") : t("savings.libre")}
            {!active && <span className="rounded-full bg-white/10 px-2 py-0.5 text-mist">{t("savings.closed")}</span>}
          </span>
          <div className="flex flex-col gap-1">
            <span className="flex items-center justify-between gap-3 text-[14px] text-mist">
              {t("savings.balance")}
              <BalanceEye />
            </span>
            <span className="num text-[38px] font-extrabold">{mask(money(s.balance, locale, s.currency))}</span>
          </div>
          {bloquee && s.unlock_date && (
            <span className="text-[14px] text-mist">{s.is_locked ? t("savings.unlockOn", { date: date(s.unlock_date, locale) }) : t("savings.unlocked")}</span>
          )}
          {s.goal_amount && (
            <div className="flex flex-col gap-2">
              <span className="h-2 overflow-hidden rounded-full bg-white/12">
                <span className="block h-full rounded-full bg-gold" style={{ width: `${Math.min(100, s.progress_percent ?? 0)}%` }} />
              </span>
              <span className="text-[13px] text-mist">
                {t("savings.goalOf", { p: s.progress_percent ?? 0, goal: money(s.goal_amount, locale, s.currency) })}
              </span>
            </div>
          )}
          {active && (
            <div className="mt-1 grid grid-cols-2 gap-2.5 sm:max-w-md">
              <ButtonLink href={`/deposit?pot=${s.id}`} variant="gold">
                <IconUp size={19} />
                {t("savings.deposit")}
              </ButtonLink>
              {s.can_withdraw ? (
                <ButtonLink href={`/withdraw?pot=${s.id}`} className="bg-white/12 hover:bg-white/20">
                  <IconDown size={19} />
                  {t("savings.withdraw")}
                </ButtonLink>
              ) : (
                <span className="inline-flex h-[52px] items-center justify-center gap-2 rounded-2xl bg-white/6 px-4 text-[14px] font-semibold text-white/50">
                  <IconLock size={17} />
                  {t("savings.withdraw")}
                </span>
              )}
            </div>
          )}
        </section>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <div className="flex flex-col gap-3">
          <Card className="flex items-start gap-3 p-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <IconRepeat size={19} />
            </span>
            <div className="flex flex-col gap-0.5">
              <span className="text-[14px] font-bold">{t("savings.autoDeposit")}</span>
              {s.auto_deposit.enabled && s.auto_deposit.amount ? (
                <>
                  <span className="text-[13.5px] text-muted">
                    {t("savings.autoDepositOn", { amount: money(s.auto_deposit.amount, locale, s.currency), day: s.auto_deposit.day ?? "" })}
                  </span>
                  {s.auto_deposit.next_on && (
                    <span className="text-[13px] text-muted">{t("savings.autoDepositNext", { date: date(s.auto_deposit.next_on, locale) })}</span>
                  )}
                </>
              ) : (
                <span className="text-[13.5px] text-muted">{t("savings.autoDepositOff")}</span>
              )}
            </div>
          </Card>
          {s.goal_amount && (
            <Card className="flex items-start gap-3 p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold-soft text-gold-ink">
                <IconTarget size={19} />
              </span>
              <div className="flex flex-col gap-0.5">
                <span className="text-[14px] font-bold">{t("savings.goal")}</span>
                <span className="text-[13.5px] text-muted">{money(s.goal_amount, locale, s.currency)}</span>
              </div>
            </Card>
          )}
          {active && (
            <button onClick={() => setClosing(true)} className="self-start px-1 py-2 text-[14px] font-semibold text-danger hover:underline">
              {t("savings.closePot")}
            </button>
          )}
        </div>

        <section className="flex flex-col gap-2">
          <h2 className="text-[18px] font-bold">{t("savings.transactions")}</h2>
          {!s.transactions?.length ? (
            <p className="py-6 text-[14px] text-muted">{t("savings.noTransactions")}</p>
          ) : (
            <div className="-mx-2 flex flex-col">
              {s.transactions.map((tx) => (
                <Link key={tx.reference} href={`/operations/${tx.reference}`} className="flex items-center gap-3 rounded-2xl px-2 py-2.5 hover:bg-field">
                  <span
                    className={cx(
                      "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl",
                      tx.type === "deposit" ? "bg-brand-soft text-brand" : "bg-field text-ink",
                    )}
                  >
                    {tx.type === "deposit" ? <IconUp size={20} /> : <IconDown size={20} />}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-[14.5px] font-semibold">
                      {t(`savings.txType.${tx.type}`)}
                      {tx.is_auto && <span className="font-normal text-muted"> · {t("savings.auto")}</span>}
                    </span>
                    <span className="text-[12.5px] text-muted">{dateTime(tx.created_at, locale)}</span>
                  </span>
                  <span className="flex flex-col items-end gap-1">
                    <span className={cx("num text-[15px] font-bold", tx.type === "deposit" ? "text-brand" : "text-ink")}>
                      {tx.type === "deposit" ? "+" : "−"}
                      {money(tx.amount, locale, tx.currency)}
                    </span>
                    {tx.status !== "successful" && <StatusBadge status={tx.status} />}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>

      <Modal open={editing} onClose={() => setEditing(false)} title={t("savings.form.editTitle")}>
        <SavingsForm
          initial={s}
          submitLabel={t("common.save")}
          onSubmit={async (v) => {
            const res = await api.patch<{ data: SavingsAccount }>(`/savings/${s.id}`, savingsPayload(v, true));
            setData({ data: { ...res.data, transactions: s.transactions } });
            setEditing(false);
          }}
        />
      </Modal>

      <Modal open={closing} onClose={() => setClosing(false)} title={t("savings.closePot")}>
        <div className="flex flex-col gap-4">
          <p className="text-[15px]">{t("savings.closeConfirm", { name: s.name })}</p>
          {s.balance > 0 && <Alert kind="warning">{t("savings.closeNotEmpty")}</Alert>}
          {closeError && <Alert>{closeError}</Alert>}
          <div className="grid grid-cols-2 gap-2.5">
            <Button variant="secondary" onClick={() => setClosing(false)}>
              {t("common.cancel")}
            </Button>
            <Button variant="danger" loading={busy} disabled={s.balance > 0} onClick={close}>
              {t("common.confirm")}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

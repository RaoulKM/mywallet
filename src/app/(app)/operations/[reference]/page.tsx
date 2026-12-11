"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { LoadError, Loading } from "@/components/blocks";
import { IconFile } from "@/components/icons";
import { ApproveOnPhone } from "@/components/ApproveOnPhone";
import { StatusScreen, type Tone } from "@/components/StatusScreen";
import { Alert, Button, ButtonLink, Card, Row, StatusBadge } from "@/components/ui";
import { useI18n } from "@/i18n/I18nProvider";
import { download } from "@/lib/api";
import { dateTime, money, phone as fmtPhone } from "@/lib/format";
import type { SavingsTransaction } from "@/lib/types";
import { useApi, usePolling } from "@/lib/useApi";

export default function OperationPage() {
  const { reference } = useParams<{ reference: string }>();
  const { t, locale, errorMessage } = useI18n();
  const { data, error, loading, reload } = useApi<{ data: SavingsTransaction }>(`/savings-transactions/${reference}`);
  const tx = data?.data;
  usePolling(reload, tx?.status === "pending", 3000);
  const [dlError, setDlError] = useState("");
  const [dl, setDl] = useState(false);

  if (loading && !data) return <Loading variant="detail" />;
  if (error && !data) return <LoadError error={error} onRetry={reload} />;
  if (!tx) return null;

  const amount = money(tx.amount, locale, tx.currency);
  const isDeposit = tx.type === "deposit";
  const tone: Tone =
    tx.status === "pending" ? (isDeposit ? "phone" : "progress") : tx.status === "successful" ? "ok" : tx.status === "expired" ? "expired" : "fail";
  const title = t(`op.status.${tx.status}.title`);
  let text = t(`op.status.${tx.status}.text`);
  if (tx.status === "pending") text = isDeposit ? t("op.depositPending", { amount }) : t("op.withdrawPending", { amount });
  if (tx.status === "successful") text = isDeposit ? t("op.depositDone", { amount }) : t("op.withdrawDone", { amount });
  if (!isDeposit && (tx.status === "failed" || tx.status === "expired")) text = t("op.withdrawFailed");

  async function receipt() {
    setDl(true);
    setDlError("");
    try {
      await download(`/receipts/${tx!.reference}?format=pdf`, `receipt-${tx!.reference}.pdf`);
    } catch (e) {
      setDlError(errorMessage(e));
    } finally {
      setDl(false);
    }
  }

  return (
    <StatusScreen
      tone={tone}
      title={title}
      text={text}
      amount={amount}
      footer={
        <>
          {tx.status === "successful" && (
            <Button variant="secondary" onClick={receipt} loading={dl}>
              <IconFile size={19} />
              {t("transfer.receipt")}
            </Button>
          )}
          {dlError && <Alert>{dlError}</Alert>}
          <ButtonLink href="/home">{t("common.backHome")}</ButtonLink>
        </>
      }
    >
      {tx.status === "pending" && isDeposit && <ApproveOnPhone amount={amount} />}
      <Card className="px-5 py-2">
        <Row label={t("common.status")}>
          <StatusBadge status={tx.status} />
        </Row>
        <Row label={t("common.reference")}>
          <span className="font-mono text-[13px]">{tx.reference}</span>
        </Row>
        <Row label={isDeposit ? t("savings.txType.deposit") : t("savings.txType.withdrawal")}>{fmtPhone(tx.msisdn)}</Row>
        {tx.fee > 0 && <Row label={t("common.fee")}>{money(tx.fee, locale, tx.currency)}</Row>}
        {tx.balance_after !== null && <Row label={t("savings.balance")}>{money(tx.balance_after, locale, tx.currency)}</Row>}
        <Row label={t("common.date")}>{dateTime(tx.created_at, locale)}</Row>
        {tx.failure_reason && tx.status !== "successful" && <Row label="MoMo">{tx.failure_message ?? tx.failure_reason}</Row>}
      </Card>
      {tx.status === "pending" && !isDeposit && <p className="text-center text-[13px] text-muted">{t("transfer.autoRefresh")}</p>}
    </StatusScreen>
  );
}

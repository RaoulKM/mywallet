"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { LoadError, Loading } from "@/components/blocks";
import { IconFile, IconSend } from "@/components/icons";
import { ApproveOnPhone } from "@/components/ApproveOnPhone";
import { StatusScreen, type Tone } from "@/components/StatusScreen";
import { Alert, Button, ButtonLink, Card, cx, Row, StatusBadge } from "@/components/ui";
import { useI18n } from "@/i18n/I18nProvider";
import { download } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { dateTime, money, phone as fmtPhone } from "@/lib/format";
import { FINAL_TRANSFER, type Transfer, type TransferStatus } from "@/lib/types";
import { useApi, usePolling } from "@/lib/useApi";

const TONE: Record<TransferStatus, Tone> = {
  pending: "phone",
  collected: "progress",
  disbursing: "progress",
  successful: "ok",
  failed: "fail",
  expired: "expired",
  refund_pending: "refund",
  refunded: "refund",
  refund_failed: "fail",
};

// The four steps shown on the timeline (mockup: request → payment → transfer → credited).
const STEPS: TransferStatus[][] = [["pending"], ["collected"], ["disbursing"], ["successful"]];

export default function TransferStatusPage() {
  const { reference } = useParams<{ reference: string }>();
  const { t, locale, errorMessage } = useI18n();
  const { user } = useAuth();
  const { data, error, loading, reload } = useApi<{ data: Transfer }>(`/transfers/${reference}`);
  const tr = data?.data;
  const final = tr ? FINAL_TRANSFER.includes(tr.status) : true;
  usePolling(reload, !final, 3000);
  const [dl, setDl] = useState(false);
  const [dlError, setDlError] = useState("");

  if (loading && !data) return <Loading variant="detail" />;
  if (error && !data) return <LoadError error={error} onRetry={reload} />;
  if (!tr) return null;

  const incoming = user && tr.sender_phone !== user.phone && tr.recipient_phone === user.phone;
  const name = tr.recipient_name ?? fmtPhone(tr.recipient_phone);
  const vars = { amount: money(tr.status.startsWith("refund") ? tr.total : tr.amount, locale, tr.currency), name, n: Math.max(1, tr.disbursement_attempts) };
  const current = STEPS.findIndex((s) => s.includes(tr.status));
  const showTimeline = ["pending", "collected", "disbursing", "successful"].includes(tr.status);

  async function receipt() {
    setDl(true);
    setDlError("");
    try {
      await download(`/receipts/${tr!.reference}?format=pdf`, `receipt-${tr!.reference}.pdf`);
    } catch (e) {
      setDlError(errorMessage(e));
    } finally {
      setDl(false);
    }
  }

  return (
    <StatusScreen
      tone={TONE[tr.status]}
      warn={tr.status === "refund_failed"}
      title={t(`transfer.status.${tr.status}.title`)}
      text={t(`transfer.status.${tr.status}.text`, vars)}
      amount={money(tr.amount, locale, tr.currency)}
      footer={
        <>
          {(tr.status === "successful" || tr.status === "refunded") && (
            <Button variant="secondary" onClick={receipt} loading={dl}>
              <IconFile size={19} />
              {t("transfer.receipt")}
            </Button>
          )}
          {dlError && <Alert>{dlError}</Alert>}
          {final && !incoming && (
            <ButtonLink href="/transfer" variant="secondary">
              <IconSend size={18} />
              {t("transfer.newTransfer")}
            </ButtonLink>
          )}
          <ButtonLink href="/home">{t("common.backHome")}</ButtonLink>
        </>
      }
    >
      {showTimeline && (
        <ol className="grid grid-cols-4 gap-2">
          {[t("status.pending"), t("status.collected"), t("status.disbursing"), t("status.successful")].map((label, i) => (
            <li key={label} className="flex flex-col gap-1.5">
              <span className={cx("h-1.5 rounded-full", i < current || tr.status === "successful" ? "bg-brand" : i === current ? "bg-gold" : "bg-line")} />
              <span className={cx("text-[11.5px] font-semibold", i <= current ? "text-ink" : "text-muted")}>{label}</span>
            </li>
          ))}
        </ol>
      )}
      {tr.status === "pending" && !incoming && <ApproveOnPhone amount={money(tr.total, locale, tr.currency)} />}
      <Card className="px-5 py-2">
        <Row label={t("common.status")}>
          <StatusBadge status={tr.status} />
        </Row>
        <Row label={t("common.reference")}>
          <span className="font-mono text-[13px]">{tr.reference}</span>
        </Row>
        <Row label={t("transfer.to")}>
          {tr.recipient_name ? `${tr.recipient_name} · ` : ""}
          {fmtPhone(tr.recipient_phone)}
        </Row>
        {!incoming && <Row label={t("common.fee")}>{money(tr.fee, locale, tr.currency)}</Row>}
        {!incoming && <Row label={t("transfer.youPay")}>{money(tr.total, locale, tr.currency)}</Row>}
        {tr.note && <Row label={t("transfer.note")}>{tr.note}</Row>}
        <Row label={t("common.date")}>{dateTime(tr.created_at, locale)}</Row>
        {tr.refunds?.map((r) => (
          <Row key={r.reference} label={t("status.refunded")}>
            {money(r.amount, locale, tr.currency)} ·{" "}
            <StatusBadge status={r.status === "successful" ? "refunded" : r.status === "pending" ? "refund_pending" : "refund_failed"} />
          </Row>
        ))}
      </Card>
      {!final && <p className="text-center text-[13px] text-muted">{t("transfer.autoRefresh")}</p>}
    </StatusScreen>
  );
}

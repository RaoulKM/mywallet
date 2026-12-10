"use client";

import { FormArt } from "@/components/Illustrations";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { IconCheck, IconPhone, IconUser } from "@/components/icons";
import { PinConfirm } from "@/components/PinConfirm";
import { Alert, AmountInput, Button, Card, PageHeader, PhoneInput, Row, TextInput } from "@/components/ui";
import { useI18n } from "@/i18n/I18nProvider";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { date, money, phone as fmtPhone, toMsisdn } from "@/lib/format";
import type { Transfer, TransferPreview } from "@/lib/types";

export default function TransferPage() {
  const { t, locale, errorMessage } = useI18n();
  const { user } = useAuth();
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [preview, setPreview] = useState<TransferPreview | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const locked = user?.sensitive_ops_locked_until;

  async function check(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (phone.length !== 9) return setError(t("errors.INVALID_PHONE"));
    if (!amount) return;
    setBusy(true);
    try {
      setPreview(await api.post<TransferPreview>("/transfers/preview", { recipient_phone: toMsisdn(phone), amount: Number(amount) }));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  const reset = () => setPreview(null);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={preview ? t("transfer.confirmTitle") : t("transfer.title")}
        subtitle={preview ? undefined : t("transfer.subtitle")}
        back={preview ? undefined : "/home"}
      />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-6">
          {locked && (
            <Alert kind="warning">
              {t("profile.securityLock", { date: date(locked, locale, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) })}
            </Alert>
          )}

          {!preview ? (
            <Card className="p-5 sm:p-7">
              <form onSubmit={check} className="flex flex-col gap-5">
                <PhoneInput label={t("transfer.recipient")} value={phone} onChange={setPhone} autoFocus />
                <AmountInput label={t("transfer.amount")} value={amount} onChange={setAmount} />
                <TextInput
                  label={`${t("transfer.note")} (${t("common.optional")})`}
                  placeholder={t("transfer.notePlaceholder")}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  maxLength={140}
                />
                {error && <Alert>{error}</Alert>}
                <Button type="submit" loading={busy} disabled={!amount || phone.length !== 9 || !!locked}>
                  {t("common.continue")}
                </Button>
              </form>
            </Card>
          ) : (
            <div className="flex flex-col gap-5">
              <div className="flex items-center gap-4 rounded-[24px] bg-brand-soft px-5 py-5 text-ink">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gold text-forest">
                  {preview.recipient_name ? <IconUser size={26} /> : <IconPhone size={26} />}
                </span>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-[13px] text-muted">{t("transfer.to")}</span>
                  <span className="truncate text-[18px] font-extrabold">{preview.recipient_name ?? fmtPhone(preview.recipient_phone)}</span>
                  <span className="flex items-center gap-1.5 text-[13px] text-muted">
                    {preview.recipient_name && <span>{fmtPhone(preview.recipient_phone)} · </span>}
                    {preview.is_mywallet_user ? (
                      <span className="flex items-center gap-1 text-brand">
                        <IconCheck size={14} />
                        {t("transfer.recipientFound")}
                      </span>
                    ) : (
                      t("transfer.recipientExternal")
                    )}
                  </span>
                </div>
              </div>
              <Card className="px-5 py-2">
                <Row label={t("transfer.recipientGets")}>{money(preview.amount, locale, preview.currency)}</Row>
                <Row label={t("common.fee")}>{money(preview.fee, locale, preview.currency)}</Row>
                {note && <Row label={t("transfer.note")}>{note}</Row>}
                <div className="my-1 border-t border-line" />
                <div className="flex items-center justify-between py-3">
                  <span className="text-[15px] font-bold">{t("transfer.youPay")}</span>
                  <span className="num text-[22px] font-extrabold text-brand">{money(preview.total, locale, preview.currency)}</span>
                </div>
              </Card>
              <Alert kind="info">{t("transfer.howItWorks")}</Alert>
              <div className="grid gap-2.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
                <Button variant="secondary" onClick={reset}>
                  {t("common.back")}
                </Button>
                <Button onClick={() => setConfirming(true)}>{t("transfer.send", { amount: money(preview.amount, locale, preview.currency) })}</Button>
              </div>
            </div>
          )}

          <PinConfirm
            open={confirming}
            onClose={() => setConfirming(false)}
            onConfirm={async (pin) => {
              const res = await api.post<{ data: Transfer }>("/transfers", {
                recipient_phone: preview!.recipient_phone,
                amount: preview!.amount,
                note: note || null,
                pin,
              });
              router.push(`/transfers/${res.data.reference}`);
            }}
          />
        </div>
        <FormArt kind="transfer" />
      </div>
    </div>
  );
}

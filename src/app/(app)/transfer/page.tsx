"use client";

import { FormArt } from "@/components/Illustrations";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Skel } from "@/components/blocks";
import { IconAlert, IconCheck, IconContacts, IconPhone, IconUser } from "@/components/icons";
import { PinConfirm } from "@/components/PinConfirm";
import { Alert, AmountInput, Button, Card, cx, PageHeader, PhoneInput, Row, Spinner, TextInput } from "@/components/ui";
import { useI18n } from "@/i18n/I18nProvider";
import { api, qs } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { date, money, phone as fmtPhone, isMtnLocal, toMsisdn } from "@/lib/format";
import type { RecentRecipient, RecipientLookup, Transfer, TransferPreview } from "@/lib/types";
import { useApi } from "@/lib/useApi";

type ContactsNavigator = Navigator & {
  contacts?: { select: (props: string[], opts?: { multiple?: boolean }) => Promise<{ name?: string[]; tel?: string[] }[]> };
};

/** Contact Picker API: Android Chrome only. Elsewhere the recent recipients are the picker. */
const contactsSupported = () => typeof navigator !== "undefined" && "contacts" in navigator && "ContactsManager" in window;
const noop = () => () => {};

/** Keeps the 9 local digits of a Cameroon number, whatever the contact's format (+237, 00237, spaces). */
function localDigits(raw: string) {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("00237")) d = d.slice(5);
  else if (d.startsWith("237") && d.length === 12) d = d.slice(3);
  return d.length === 9 ? d : "";
}

function initialsOf(name: string | null) {
  if (!name) return "";
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

type Lookup = { phone: string; state: "loading" } | { phone: string; state: "done"; data: RecipientLookup } | { phone: string; state: "error"; message: string };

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
  const [confirmed, setConfirmed] = useState(false);
  const [lookup, setLookup] = useState<Lookup | null>(null);
  const canPick = useSyncExternalStore(noop, contactsSupported, () => false);
  const recents = useApi<{ data: RecentRecipient[] }>("/transfers/recipients/recent");
  const locked = user?.sensitive_ops_locked_until;

  // Prefill from the home "quick transfer" (/transfer?to=677123456&amount=25000)
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const to = (q.get("to") ?? "").replace(/\D/g, "").slice(-9);
    const amt = (q.get("amount") ?? "").replace(/\D/g, "");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (to.length === 9) setPhone(to);
    if (amt) setAmount(amt);
  }, []);

  // Live MoMo name lookup as soon as the 9 digits are typed.
  useEffect(() => {
    if (phone.length !== 9 || isMtnLocal(phone) === false) return;
    let cancelled = false;
    const msisdn = toMsisdn(phone);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLookup({ phone, state: "loading" });
    const timer = window.setTimeout(async () => {
      try {
        const data = await api.get<RecipientLookup>(`/transfers/recipient${qs({ phone: msisdn })}`);
        if (!cancelled) setLookup({ phone, state: "done", data });
      } catch (e) {
        if (!cancelled) setLookup({ phone, state: "error", message: errorMessage(e) });
      }
    }, 350);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [phone, errorMessage]);

  const current = lookup && lookup.phone === phone && phone.length === 9 ? lookup : null;
  const found = current?.state === "done" ? current.data : null;
  const blocked = !current || current.state === "loading" || current.state === "error" || found?.momo_status === "not_found";

  async function pickContact() {
    setError("");
    try {
      const nav = navigator as ContactsNavigator;
      const [c] = (await nav.contacts?.select(["name", "tel"], { multiple: false })) ?? [];
      if (!c) return;
      const local = (c.tel ?? []).map(localDigits).find(Boolean);
      if (!local) return setError(t("transfer.contactNoPhone"));
      setPhone(local);
    } catch {
      /* the person closed the picker */
    }
  }

  async function check(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (phone.length !== 9) return setError(t("errors.INVALID_PHONE"));
    if (isMtnLocal(phone) === false) return setError(t("errors.OPERATOR_NOT_SUPPORTED"));
    if (!amount || blocked) return;
    setBusy(true);
    try {
      setPreview(await api.post<TransferPreview>("/transfers/preview", { recipient_phone: toMsisdn(phone), amount: Number(amount) }));
      setConfirmed(false);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  const reset = () => setPreview(null);
  const shownName = preview ? (found?.name ?? preview.recipient_name) : null;
  const recentList = (recents.data?.data ?? []).filter((r) => r.phone !== user?.phone);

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
                {(canPick || recentList.length > 0 || recents.loading) && (
                  <div className="flex flex-col gap-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[13px] font-semibold text-muted">{t("transfer.recents")}</span>
                      {canPick && (
                        <button
                          type="button"
                          onClick={pickContact}
                          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-brand-soft px-3.5 text-[13px] font-bold text-brand transition-colors hover:bg-brand hover:text-white"
                        >
                          <IconContacts size={17} />
                          {t("transfer.pickContact")}
                        </button>
                      )}
                    </div>
                    <div className="-mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
                      {recents.loading && !recents.data
                        ? [0, 1, 2].map((i) => <Skel key={i} className="h-[74px] w-[86px] shrink-0 rounded-2xl" />)
                        : recentList.map((r) => {
                            const local = localDigits(r.phone);
                            const on = local === phone;
                            return (
                              <button
                                key={r.phone}
                                type="button"
                                onClick={() => setPhone(local)}
                                aria-pressed={on}
                                className={cx(
                                  "flex w-[86px] shrink-0 snap-start flex-col items-center gap-1.5 rounded-2xl border px-1.5 py-2 text-center transition-colors",
                                  on ? "border-brand bg-brand-soft" : "border-line bg-surface hover:border-brand/40",
                                )}
                              >
                                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gold text-[13px] font-extrabold text-forest">
                                  {initialsOf(r.name) || <IconUser size={17} />}
                                </span>
                                <span className="line-clamp-1 w-full text-[12px] font-semibold">{r.name ?? fmtPhone(r.phone).slice(5)}</span>
                              </button>
                            );
                          })}
                    </div>
                  </div>
                )}

                <div className="flex flex-col gap-2">
                  <PhoneInput label={t("transfer.recipient")} value={phone} onChange={setPhone} autoFocus />
                  <RecipientStatus lookup={current} />
                </div>
                <AmountInput label={t("transfer.amount")} value={amount} onChange={setAmount} />
                <TextInput
                  label={`${t("transfer.note")} (${t("common.optional")})`}
                  placeholder={t("transfer.notePlaceholder")}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  maxLength={140}
                />
                {error && <Alert>{error}</Alert>}
                <Button type="submit" loading={busy} disabled={!amount || phone.length !== 9 || isMtnLocal(phone) === false || blocked || !!locked}>
                  {t("common.continue")}
                </Button>
              </form>
            </Card>
          ) : (
            <div className="mw-fade-in flex flex-col gap-5">
              <div className="flex items-center gap-4 rounded-[24px] bg-brand-soft px-5 py-5 text-ink">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gold text-[18px] font-extrabold text-forest">
                  {shownName ? initialsOf(shownName) : <IconPhone size={26} />}
                </span>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-[13px] text-muted">{t("transfer.to")}</span>
                  <span className="text-[18px] leading-snug font-extrabold break-words">{shownName ?? fmtPhone(preview.recipient_phone)}</span>
                  <span className="flex flex-wrap items-center gap-x-1.5 text-[13px] text-muted">
                    {shownName && <span>{fmtPhone(preview.recipient_phone)} ·</span>}
                    {found?.momo_status === "found" ? (
                      <span className="flex items-center gap-1 font-semibold text-brand">
                        <IconCheck size={14} />
                        {t("transfer.momoVerified")}
                      </span>
                    ) : preview.is_mywallet_user ? (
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

              <label
                className={cx(
                  "flex cursor-pointer items-start gap-3 rounded-2xl border-[1.5px] px-4 py-3.5 text-[14.5px] font-semibold transition-colors",
                  confirmed ? "border-brand bg-brand-soft" : "border-gold bg-gold-soft",
                )}
              >
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(e) => setConfirmed(e.target.checked)}
                  className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-brand)]"
                />
                <span>
                  {shownName
                    ? t("transfer.confirmName", { name: shownName })
                    : t("transfer.confirmNumber", { phone: fmtPhone(preview.recipient_phone) })}
                </span>
              </label>

              <Alert kind="info">{t("transfer.howItWorks")}</Alert>
              <div className="grid gap-2.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
                <Button variant="secondary" onClick={reset}>
                  {t("common.back")}
                </Button>
                <Button onClick={() => setConfirming(true)} disabled={!confirmed} title={confirmed ? undefined : t("transfer.mustConfirm")}>
                  {t("transfer.send", { amount: money(preview.amount, locale, preview.currency) })}
                </Button>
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

/** The name of the MoMo account holder, shown live under the number. */
function RecipientStatus({ lookup }: { lookup: Lookup | null }) {
  const { t } = useI18n();
  if (!lookup) return null;
  if (lookup.state === "loading") {
    return (
      <div className="flex items-center gap-2.5 rounded-2xl bg-field px-4 py-3 text-[13.5px] text-muted" role="status">
        <Spinner className="h-4 w-4 text-brand" />
        {t("transfer.lookup")}
      </div>
    );
  }
  if (lookup.state === "error") {
    return (
      <div className="mw-fade-in flex items-start gap-2 rounded-2xl bg-danger-soft px-4 py-3 text-[13.5px] font-medium text-danger" role="alert">
        <IconAlert size={17} className="mt-0.5 shrink-0" />
        {lookup.message}
      </div>
    );
  }
  const d = lookup.data;
  if (d.momo_status === "not_found") {
    return (
      <div className="mw-fade-in flex items-start gap-2 rounded-2xl bg-danger-soft px-4 py-3 text-[13.5px] font-medium text-danger" role="alert">
        <IconAlert size={17} className="mt-0.5 shrink-0" />
        {t("transfer.momoNotFound")}
      </div>
    );
  }
  if (!d.name) {
    return (
      <div className="mw-fade-in flex items-start gap-2 rounded-2xl bg-gold-soft px-4 py-3 text-[13.5px] font-medium text-gold-ink" role="status">
        <IconAlert size={17} className="mt-0.5 shrink-0" />
        {t("transfer.momoUnavailable")}
      </div>
    );
  }
  return (
    <div className="mw-fade-in flex items-center gap-3 rounded-2xl border border-brand/25 bg-brand-soft px-3.5 py-3" role="status" aria-live="polite">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold text-[14px] font-extrabold text-forest">{initialsOf(d.name)}</span>
      <span className="flex min-w-0 flex-col">
        <span className="text-[15.5px] leading-snug font-extrabold break-words">{d.name}</span>
        <span className="flex flex-wrap items-center gap-x-1.5 text-[12.5px] text-muted">
          <span className="flex items-center gap-1 font-semibold text-brand">
            <IconCheck size={13} />
            {d.momo_status === "found" ? t("transfer.momoVerified") : t("transfer.recipientFound")}
          </span>
          {d.momo_status === "found" && d.is_mywallet_user && <span>· {t("transfer.recipientFound")}</span>}
        </span>
      </span>
    </div>
  );
}

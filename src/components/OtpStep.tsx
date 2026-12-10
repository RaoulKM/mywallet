"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { api } from "@/lib/api";
import { phone as fmtPhone } from "@/lib/format";
import { Alert, Button, DigitsInput } from "./ui";

export interface OtpSent {
  message?: string;
  expires_in?: number;
  dev_code?: string;
}

/** Second step of signup and forgot-PIN: type the SMS code, get a verification token. */
export function OtpStep({
  msisdn,
  purpose,
  sent,
  onVerified,
}: {
  msisdn: string;
  purpose: "signup" | "pin_reset";
  sent: OtpSent;
  onVerified: (token: string) => void;
}) {
  const { t, errorMessage } = useI18n();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(60);
  const [devCode, setDevCode] = useState(sent.dev_code);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  async function verify(value = code) {
    if (value.length !== 6) return;
    setLoading(true);
    setError("");
    try {
      const res = await api.post<{ verification_token: string }>("/auth/otp/verify", { phone: msisdn, purpose, code: value });
      onVerified(res.verification_token);
    } catch (e) {
      setError(errorMessage(e));
      setCode("");
    } finally {
      setLoading(false);
    }
  }

  async function resend() {
    setError("");
    try {
      const res = await api.post<OtpSent>("/auth/otp/request", { phone: msisdn, purpose });
      setDevCode(res.dev_code);
      setCooldown(60);
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        verify();
      }}
    >
      <p className="text-[15px] text-muted">{t("auth.otpSubtitle", { phone: fmtPhone(msisdn) })}</p>
      <DigitsInput length={6} value={code} onChange={setCode} label={t("auth.otpTitle")} autoFocus error={!!error} onComplete={verify} />
      {devCode && <Alert kind="warning">{t("auth.otpDev", { code: devCode })}</Alert>}
      {error && <Alert>{error}</Alert>}
      <Button type="submit" loading={loading} disabled={code.length !== 6}>
        {t("auth.verify")}
      </Button>
      <button type="button" onClick={resend} disabled={cooldown > 0} className="text-[14px] font-bold text-brand disabled:font-medium disabled:text-muted">
        {cooldown > 0 ? t("auth.otpResendIn", { s: cooldown }) : t("auth.otpResend")}
      </button>
    </form>
  );
}

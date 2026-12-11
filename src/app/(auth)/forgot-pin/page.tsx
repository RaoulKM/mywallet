"use client";

import { useState } from "react";
import { AuthLayout } from "@/components/AuthLayout";
import { NewPinStep } from "@/components/NewPinStep";
import { OtpStep, type OtpSent } from "@/components/OtpStep";
import { Alert, Button, ButtonLink, PhoneInput, TextInput } from "@/components/ui";
import { IconShield } from "@/components/icons";
import { useI18n } from "@/i18n/I18nProvider";
import { api, ApiError } from "@/lib/api";
import { useRedirectIfSignedIn } from "@/lib/auth";
import { isMtnLocal, toMsisdn } from "@/lib/format";

type Step = "phone" | "otp" | "identity" | "pin" | "done";
const ORDER: Step[] = ["phone", "otp", "identity", "pin"];

export default function ForgotPinPage() {
  const { t, errorMessage } = useI18n();
  useRedirectIfSignedIn();
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [sent, setSent] = useState<OtpSent>({});
  const [token, setToken] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [idNumber, setIdNumber] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const msisdn = toMsisdn(phone);

  async function requestCode(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (phone.length !== 9) return setError(t("errors.INVALID_PHONE"));
    if (isMtnLocal(phone) === false) return setError(t("errors.OPERATOR_NOT_SUPPORTED"));
    setLoading(true);
    try {
      setSent(await api.post<OtpSent>("/auth/otp/request", { phone: msisdn, purpose: "pin_reset" }));
      setStep("otp");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function reset(pin: string) {
    setLoading(true);
    setError("");
    try {
      await api.post("/auth/pin/reset", {
        verification_token: token,
        birth_date: birthDate,
        id_document_number: idNumber || null,
        pin,
        pin_confirmation: pin,
      });
      setStep("done");
    } catch (err) {
      if (err instanceof ApiError && err.code === "IDENTITY_MISMATCH") setStep("identity");
      if (err instanceof ApiError && err.code === "VERIFICATION_EXPIRED") setStep("phone");
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  if (step === "done") {
    return (
      <AuthLayout title={t("auth.pinChangedTitle")} subtitle={t("auth.pinChangedSubtitle")}>
        <div className="flex flex-col items-center gap-6 py-4">
          <span className="flex h-24 w-24 items-center justify-center rounded-[32px] bg-brand-soft text-brand">
            <IconShield size={44} />
          </span>
          <ButtonLink href="/login" className="w-full">
            {t("auth.backToLogin")}
          </ButtonLink>
        </div>
      </AuthLayout>
    );
  }

  const idx = ORDER.indexOf(step);
  return (
    <AuthLayout
      title={
        step === "phone"
          ? t("auth.forgotTitle")
          : step === "otp"
            ? t("auth.otpTitle")
            : step === "identity"
              ? t("auth.forgotIdentityTitle")
              : t("auth.newPinTitle")
      }
      subtitle={step === "phone" ? t("auth.forgotSubtitle") : step === "identity" ? t("auth.forgotIdentitySubtitle") : undefined}
      steps={{ labels: [t("auth.stepPhone"), t("auth.stepCode"), t("auth.stepIdentity"), t("auth.stepPin")], current: idx }}
      back={step === "phone" ? "/login" : undefined}
      onBack={step === "phone" ? undefined : () => setStep(step === "otp" || step === "identity" ? "phone" : "identity")}
    >
      {step === "phone" && (
        <form onSubmit={requestCode} className="flex flex-col gap-4">
          <PhoneInput label={t("auth.phone")} value={phone} onChange={setPhone} autoFocus />
          {error && <Alert>{error}</Alert>}
          <Button type="submit" loading={loading}>
            {t("auth.sendCode")}
          </Button>
        </form>
      )}
      {step === "otp" && (
        <OtpStep
          msisdn={msisdn}
          purpose="pin_reset"
          sent={sent}
          onVerified={(tok) => {
            setToken(tok);
            setStep("identity");
          }}
        />
      )}
      {step === "identity" && (
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            setError("");
            setStep("pin");
          }}
        >
          <TextInput label={t("auth.birthDate")} type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} required />
          <TextInput label={`${t("auth.idNumber")} (${t("common.optional")})`} value={idNumber} onChange={(e) => setIdNumber(e.target.value)} />
          {error && <Alert>{error}</Alert>}
          <Button type="submit">{t("common.continue")}</Button>
        </form>
      )}
      {step === "pin" && <NewPinStep onDone={reset} loading={loading} serverError={error} />}
    </AuthLayout>
  );
}

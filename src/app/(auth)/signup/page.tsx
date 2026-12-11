"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AuthLayout } from "@/components/AuthLayout";
import { NewPinStep } from "@/components/NewPinStep";
import { OtpStep, type OtpSent } from "@/components/OtpStep";
import { Dropdown } from "@/components/Dropdown";
import { Alert, Button, Field, PhoneInput, TextInput } from "@/components/ui";
import { IconCheck } from "@/components/icons";
import { useI18n } from "@/i18n/I18nProvider";
import { api, ApiError } from "@/lib/api";
import { useAuth, useRedirectIfSignedIn } from "@/lib/auth";
import { deviceLabel, isMtnLocal, toMsisdn } from "@/lib/format";
import type { User } from "@/lib/types";

type Step = "phone" | "otp" | "identity" | "pin" | "done";
const ORDER: Step[] = ["phone", "otp", "identity", "pin"];

export default function SignupPage() {
  const { t, locale, errorMessage } = useI18n();
  const { signIn } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState<Step>("phone");
  const [accepted, setAccepted] = useState(false);
  useRedirectIfSignedIn(step !== "done");

  const [phone, setPhone] = useState("");
  const [sent, setSent] = useState<OtpSent>({});
  const [token, setToken] = useState("");
  const [identity, setIdentity] = useState({ first_name: "", last_name: "", email: "", birth_date: "", id_document_type: "", id_document_number: "" });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [firstName, setFirstName] = useState("");

  const msisdn = toMsisdn(phone);

  async function requestCode(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (phone.length !== 9) return setError(t("errors.INVALID_PHONE"));
    if (isMtnLocal(phone) === false) return setError(t("errors.OPERATOR_NOT_SUPPORTED"));
    setLoading(true);
    try {
      setSent(await api.post<OtpSent>("/auth/otp/request", { phone: msisdn, purpose: "signup" }));
      setStep("otp");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function register(pin: string) {
    setLoading(true);
    setError("");
    try {
      const body = {
        verification_token: token,
        ...identity,
        email: identity.email || null,
        id_document_type: identity.id_document_type || null,
        id_document_number: identity.id_document_number || null,
        pin,
        pin_confirmation: pin,
        device_name: deviceLabel(),
        locale,
      };
      const res = await api.post<{ token: string; user: User }>("/auth/register", body);
      signIn(res.token, res.user);
      setFirstName(res.user.first_name);
      setStep("done");
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fields).length && !err.fields.pin) {
        // A field of the identity form was refused: go back to it with the messages.
        setFieldErrors(err.fields);
        setStep("identity");
      }
      if (err instanceof ApiError && err.code === "VERIFICATION_EXPIRED") setStep("phone");
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  const fe = (k: string) => fieldErrors[k]?.[0];
  const set = (k: keyof typeof identity) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setIdentity((s) => ({ ...s, [k]: e.target.value }));
    setFieldErrors((f) => ({ ...f, [k]: [] }));
  };

  if (step === "done") {
    return (
      <AuthLayout title={t("auth.welcomeTitle", { name: firstName })} subtitle={t("auth.welcomeSubtitle")}>
        <div className="flex flex-col items-center gap-6 py-4">
          <span className="flex h-24 w-24 items-center justify-center rounded-[32px] bg-brand-soft text-brand">
            <IconCheck size={44} />
          </span>
          <Button className="w-full" onClick={() => router.replace("/home")}>
            {t("auth.start")}
          </Button>
        </div>
      </AuthLayout>
    );
  }

  const stepIndex = ORDER.indexOf(step);
  const steps = { labels: [t("auth.stepPhone"), t("auth.stepCode"), t("auth.stepIdentity"), t("auth.stepPin")], current: stepIndex };
  const back = step === "phone" ? undefined : () => setStep(step === "pin" ? "identity" : "phone");

  return (
    <AuthLayout
      title={
        step === "phone" ? t("auth.signupTitle") : step === "otp" ? t("auth.otpTitle") : step === "identity" ? t("auth.identityTitle") : t("auth.pinTitle")
      }
      subtitle={step === "phone" ? t("auth.signupSubtitle") : step === "identity" ? t("auth.identitySubtitle") : undefined}
      steps={steps}
      onBack={back}
      back={step === "phone" ? "/login" : undefined}
    >
      {step === "phone" && (
        <form onSubmit={requestCode} className="flex flex-col gap-4">
          <PhoneInput label={t("auth.phone")} value={phone} onChange={setPhone} autoFocus />
          <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-field px-4 py-3.5 text-[13.5px] leading-relaxed text-ink">
            <input type="checkbox" required checked={accepted} onChange={(e) => setAccepted(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-brand)]" />
            <span>
              {t("auth.accept1")}{" "}
              <Link href="/legal/cgu" target="_blank" className="font-bold text-brand underline underline-offset-2">
                {t("auth.acceptTerms")}
              </Link>
              {t("auth.accept2")}{" "}
              <Link href="/legal/confidentialite" target="_blank" className="font-bold text-brand underline underline-offset-2">
                {t("auth.acceptPrivacy")}
              </Link>
              .
            </span>
          </label>
          {error && <Alert>{error}</Alert>}
          <Button type="submit" loading={loading} disabled={!accepted}>
            {t("auth.sendCode")}
          </Button>
          <p className="text-center text-[14px] text-muted">
            {t("auth.haveAccount")}{" "}
            <Link href="/login" className="font-bold text-brand hover:text-forest">
              {t("auth.login")}
            </Link>
          </p>
        </form>
      )}

      {step === "otp" && (
        <OtpStep
          msisdn={msisdn}
          purpose="signup"
          sent={sent}
          onVerified={(tok) => {
            setToken(tok);
            setError("");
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
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput
              label={t("auth.firstName")}
              value={identity.first_name}
              onChange={set("first_name")}
              required
              autoComplete="given-name"
              error={fe("first_name")}
            />
            <TextInput
              label={t("auth.lastName")}
              value={identity.last_name}
              onChange={set("last_name")}
              required
              autoComplete="family-name"
              error={fe("last_name")}
            />
          </div>
          <TextInput
            label={`${t("auth.email")} (${t("common.optional")})`}
            type="email"
            value={identity.email}
            onChange={set("email")}
            autoComplete="email"
            error={fe("email")}
          />
          <TextInput label={t("auth.birthDate")} type="date" value={identity.birth_date} onChange={set("birth_date")} required error={fe("birth_date")} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={`${t("auth.idType")} (${t("common.optional")})`} htmlFor="idtype" error={fe("id_document_type")}>
              <Dropdown
                id="idtype"
                label={t("auth.idType")}
                placeholder={t("auth.chooseIdType")}
                value={identity.id_document_type}
                onChange={(v) => setIdentity((x) => ({ ...x, id_document_type: v }))}
                invalid={!!fe("id_document_type")}
                options={[
                  { value: "", label: t("auth.chooseIdType") },
                  { value: "cni", label: t("auth.idTypes.cni") },
                  { value: "passeport", label: t("auth.idTypes.passeport") },
                  { value: "carte_sejour", label: t("auth.idTypes.carte_sejour") },
                ]}
              />
            </Field>
            <TextInput label={t("auth.idNumber")} value={identity.id_document_number} onChange={set("id_document_number")} error={fe("id_document_number")} />
          </div>
          {error && <Alert>{error}</Alert>}
          <Button type="submit">{t("common.continue")}</Button>
        </form>
      )}

      {step === "pin" && <NewPinStep onDone={register} loading={loading} serverError={error} />}
    </AuthLayout>
  );
}

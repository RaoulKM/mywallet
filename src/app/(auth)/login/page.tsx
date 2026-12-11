"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthLayout } from "@/components/AuthLayout";
import { LogoLoader } from "@/components/brand";
import { Alert, Button, PhoneInput, PinField } from "@/components/ui";
import { useI18n } from "@/i18n/I18nProvider";
import { api } from "@/lib/api";
import { useAuth, useRedirectIfSignedIn } from "@/lib/auth";
import { deviceLabel, isMtnLocal, toMsisdn } from "@/lib/format";
import type { User } from "@/lib/types";

export default function LoginPage() {
  const { t, errorMessage } = useI18n();
  const { signIn } = useAuth();
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const [entering, setEntering] = useState(false);
  useRedirectIfSignedIn(!entering);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("expired")) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setInfo(t("common.sessionExpired"));
    }
  }, [t]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (phone.length !== 9) return setError(t("errors.INVALID_PHONE"));
    if (isMtnLocal(phone) === false) return setError(t("errors.OPERATOR_NOT_SUPPORTED"));
    if (pin.length < 4) return setError(t("auth.pinTooShort"));
    setLoading(true);
    try {
      const res = await api.post<{ token: string; user: User }>("/auth/login", { phone: toMsisdn(phone), pin, device_name: deviceLabel() });
      setEntering(true);
      signIn(res.token, res.user);
      setTimeout(() => router.replace("/home"), 900);
    } catch (err) {
      setError(errorMessage(err));
      setPin("");
      setLoading(false);
    }
  }

  if (entering) return <LogoLoader />;

  return (
    <AuthLayout title={t("auth.welcomeBack")} subtitle={t("auth.loginSubtitle")}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        {info && <Alert kind="info">{info}</Alert>}
        <PhoneInput label={t("auth.phone")} value={phone} onChange={setPhone} autoFocus />
        <PinField label={t("auth.pin")} value={pin} onChange={setPin} />
        <Link href="/forgot-pin" className="self-end text-[14px] font-bold text-brand hover:text-forest">
          {t("auth.forgotPin")}
        </Link>
        {error && <Alert>{error}</Alert>}
        <Button type="submit" loading={loading} className="mt-2">
          {t("auth.login")}
        </Button>
        <p className="text-center text-[14px] text-muted">
          {t("auth.noAccount")}{" "}
          <Link href="/signup" className="font-bold text-brand hover:text-forest">
            {t("auth.createAccount")}
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}

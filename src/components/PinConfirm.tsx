"use client";

import { useState } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { Alert, Button, DigitsInput, Modal } from "./ui";

/** PINs created in the app have 4 digits: one box per digit. */
const PIN_LENGTH = 4;

/** Asks for the secret code before a sensitive operation (withdrawal, transfer). */
export function PinConfirm({
  open,
  onClose,
  onConfirm,
  summary,
  title,
  subtitle,
}: {
  title?: string;
  subtitle?: string;
  open: boolean;
  onClose: () => void;
  onConfirm: (pin: string) => Promise<void>;
  summary?: React.ReactNode;
}) {
  const { t, errorMessage } = useI18n();
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [shake, setShake] = useState(0);

  async function submit(value = pin) {
    if (value.length < PIN_LENGTH) return setError(t("auth.pinTooShort"));
    setLoading(true);
    setError("");
    try {
      await onConfirm(value);
      setPin("");
    } catch (e) {
      setError(errorMessage(e));
      setPin("");
      setShake((n) => n + 1);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={() => {
        setPin("");
        setError("");
        onClose();
      }}
      title={title ?? t("pin.confirmTitle")}
    >
      <form
        className="flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        {summary}
        <p className="text-[14px] text-muted">{subtitle ?? t("pin.confirmSubtitle")}</p>
        <div key={shake} className={shake ? "mw-shake" : undefined}>
          <DigitsInput
            length={PIN_LENGTH}
            secret
            label={t("pin.label")}
            value={pin}
            onChange={(v) => {
              setPin(v);
              if (error) setError("");
            }}
            onComplete={(v) => {
              if (!loading) submit(v);
            }}
            autoFocus={open}
            error={!!error}
          />
        </div>
        {error && <Alert>{error}</Alert>}
        <Button type="submit" loading={loading} disabled={pin.length < PIN_LENGTH}>
          {t("common.confirm")}
        </Button>
      </form>
    </Modal>
  );
}

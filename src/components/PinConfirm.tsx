"use client";

import { useState } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { Alert, Button, Modal, PinField } from "./ui";

/** Asks for the secret code before a sensitive operation (withdrawal, transfer). */
export function PinConfirm({
  open,
  onClose,
  onConfirm,
  summary,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: (pin: string) => Promise<void>;
  summary?: React.ReactNode;
}) {
  const { t, errorMessage } = useI18n();
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(value = pin) {
    if (value.length < 4) return setError(t("auth.pinTooShort"));
    setLoading(true);
    setError("");
    try {
      await onConfirm(value);
      setPin("");
    } catch (e) {
      setError(errorMessage(e));
      setPin("");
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
      title={t("pin.confirmTitle")}
    >
      <form
        className="flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        {summary}
        <p className="text-[14px] text-muted">{t("pin.confirmSubtitle")}</p>
        <PinField label={t("pin.label")} value={pin} onChange={setPin} autoFocus error={!!error} />
        {error && <Alert>{error}</Alert>}
        <Button type="submit" loading={loading}>
          {t("common.confirm")}
        </Button>
      </form>
    </Modal>
  );
}

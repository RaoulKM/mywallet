"use client";

import { useState } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { Alert, Button, DigitsInput } from "./ui";

/** Choose then confirm a 4-digit secret code. */
export function NewPinStep({ onDone, loading, serverError }: { onDone: (pin: string) => void; loading?: boolean; serverError?: string }) {
  const { t } = useI18n();
  const [pin, setPin] = useState("");
  const [confirm, setConfirm] = useState("");
  const [stage, setStage] = useState<"create" | "confirm">("create");
  const [error, setError] = useState("");

  function finish(value: string) {
    if (value !== pin) {
      setError(t("auth.pinMismatch"));
      setConfirm("");
      return;
    }
    setError("");
    onDone(pin);
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h2 className="text-[18px] font-bold">{stage === "create" ? t("auth.pinTitle") : t("auth.pinConfirmTitle")}</h2>
        <p className="text-[14px] text-muted">{stage === "create" ? t("auth.pinSubtitle") : t("auth.pinConfirmSubtitle")}</p>
      </div>
      {stage === "create" ? (
        <DigitsInput key="c" length={4} value={pin} onChange={setPin} secret label={t("auth.pinTitle")} autoFocus onComplete={() => setStage("confirm")} />
      ) : (
        <DigitsInput
          key="v"
          length={4}
          value={confirm}
          onChange={setConfirm}
          secret
          label={t("auth.pinConfirmTitle")}
          autoFocus
          error={!!error}
          onComplete={finish}
        />
      )}
      {(error || serverError) && <Alert>{error || serverError}</Alert>}
      {stage === "confirm" ? (
        <div className="flex flex-col gap-2">
          <Button loading={loading} disabled={confirm.length !== 4} onClick={() => finish(confirm)}>
            {t("common.confirm")}
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              setStage("create");
              setPin("");
              setConfirm("");
              setError("");
            }}
          >
            {t("common.back")}
          </Button>
        </div>
      ) : (
        <Button disabled={pin.length !== 4} onClick={() => setStage("confirm")}>
          {t("common.continue")}
        </Button>
      )}
    </div>
  );
}

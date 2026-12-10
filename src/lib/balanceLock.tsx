"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { PinConfirm } from "@/components/PinConfirm";
import { useI18n } from "@/i18n/I18nProvider";
import { api } from "./api";

/**
 * Bank-style balance privacy: amounts stay masked until the user types the secret code
 * set in the app (4-6 digits). Once confirmed they stay visible for 5 minutes in this tab.
 */
const KEY = "mw_balance_until";
const VISIBLE_MS = 5 * 60 * 1000;

interface BalanceLockValue {
  revealed: boolean;
  reveal: () => void;
  hide: () => void;
  mask: (formatted: string) => string;
}

const Ctx = createContext<BalanceLockValue | null>(null);

export function BalanceLockProvider({ children }: { children: React.ReactNode }) {
  const { t } = useI18n();
  const [until, setUntil] = useState(0);
  const [asking, setAsking] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUntil(Number(sessionStorage.getItem(KEY) ?? 0));
    const id = window.setInterval(() => setNow(Date.now()), 15_000);
    return () => window.clearInterval(id);
  }, []);

  const revealed = until > now;

  const hide = useCallback(() => {
    sessionStorage.removeItem(KEY);
    setUntil(0);
  }, []);

  const value: BalanceLockValue = {
    revealed,
    reveal: () => setAsking(true),
    hide,
    mask: (formatted) => (revealed ? formatted : "• • • • •"),
  };

  return (
    <Ctx.Provider value={value}>
      {children}
      <PinConfirm
        open={asking}
        onClose={() => setAsking(false)}
        title={t("balance.revealTitle")}
        subtitle={t("balance.revealSubtitle")}
        onConfirm={async (pin) => {
          await api.post("/me/pin/verify", { pin });
          const u = Date.now() + VISIBLE_MS;
          sessionStorage.setItem(KEY, String(u));
          setNow(Date.now());
          setUntil(u);
          setAsking(false);
        }}
      />
    </Ctx.Provider>
  );
}

export function useBalanceLock() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useBalanceLock outside BalanceLockProvider");
  return v;
}

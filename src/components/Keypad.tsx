"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { IconBackspace, IconShield } from "./icons";
import { cx } from "./ui";

/**
 * In-app numeric keypad for touch screens. Number fields (amount, phone, secret code)
 * set inputMode="none" so the phone's own keyboard never opens, and this keypad slides up instead.
 * On a computer (fine pointer) fields keep the normal keyboard.
 */

type Target = {
  get: () => string;
  apply: (next: string) => void;
  max: number;
  label?: string;
  secret?: boolean;
  input: HTMLInputElement | null;
};

type Ctx = {
  enabled: boolean;
  active: Target | null;
  open: (t: Target) => void;
  close: (t?: Target) => void;
};

const KeypadContext = createContext<Ctx | null>(null);
const KEYPAD_HEIGHT = 292;

function subscribeCoarse(cb: () => void) {
  const mq = window.matchMedia("(pointer: coarse)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
const coarseNow = () => window.matchMedia("(pointer: coarse)").matches;

export function KeypadProvider({ children }: { children: ReactNode }) {
  const enabled = useSyncExternalStore(subscribeCoarse, coarseNow, () => false);
  const [active, setActive] = useState<Target | null>(null);
  const closeTimer = useRef<number | undefined>(undefined);

  const open = useCallback((t: Target) => {
    window.clearTimeout(closeTimer.current);
    setActive(t);
  }, []);
  const close = useCallback((t?: Target) => {
    // Small delay: focus may simply be moving to another keypad field.
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setActive((cur) => (!t || cur === t ? null : cur)), 60);
  }, []);

  // Leave room under the page so the keypad never hides the field being typed.
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--mw-keypad-h", active ? `${KEYPAD_HEIGHT}px` : "0px");
    if (active?.input) {
      const el = active.input;
      window.setTimeout(() => el.scrollIntoView({ block: "center", behavior: "smooth" }), 80);
    }
  }, [active]);

  const value = useMemo(() => ({ enabled, active, open, close }), [enabled, active, open, close]);
  return <KeypadContext.Provider value={value}>{children}</KeypadContext.Provider>;
}

/**
 * Hook for a digits-only field. `apply` receives the new raw value (already cut to `max`),
 * exactly as if the person had typed it.
 */
export function useKeypad({
  ref,
  value,
  apply,
  max,
  label,
  secret,
}: {
  ref: React.RefObject<HTMLInputElement | null>;
  value: string;
  apply: (next: string) => void;
  max: number;
  label?: string;
  secret?: boolean;
}) {
  const ctx = useContext(KeypadContext);
  const latest = useRef({ value, apply });
  useEffect(() => {
    latest.current = { value, apply };
  });
  const target = useMemo<Target>(
    () => ({
      get: () => latest.current.value,
      apply: (next) => latest.current.apply(next),
      max,
      label,
      secret,
      get input() {
        return ref.current;
      },
    }),
    [max, label, secret, ref],
  );
  const enabled = !!ctx?.enabled;
  return {
    enabled,
    inputProps: enabled
      ? {
          inputMode: "none" as const,
          onFocus: () => ctx!.open(target),
          onBlur: () => ctx!.close(target),
          onClick: () => ctx!.open(target),
        }
      : {},
  };
}

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"];

export function Keypad() {
  const ctx = useContext(KeypadContext);
  const { t } = useI18n();
  const repeat = useRef<number | undefined>(undefined);
  const active = ctx?.active;

  useEffect(() => () => window.clearInterval(repeat.current), []);
  if (!ctx?.enabled || !active) return null;

  function press(key: string) {
    const cur = active!.get();
    if (key === "del") return active!.apply(cur.slice(0, -1));
    if (cur.length >= active!.max) return;
    navigator.vibrate?.(8);
    active!.apply((cur + key).slice(0, active!.max));
  }

  // Keep the focus in the field: the keypad never takes it.
  const keep = (e: React.PointerEvent | React.MouseEvent) => e.preventDefault();

  return (
    <div
      className="mw-sheet-up fixed inset-x-0 bottom-0 z-[70] select-none rounded-t-[26px] border-t border-white/10 bg-[#062f1e] px-3 pb-[max(env(safe-area-inset-bottom),10px)] pt-2.5 text-white shadow-[0_-18px_40px_rgba(0,0,0,.28)]"
      style={{ height: KEYPAD_HEIGHT }}
      onPointerDown={keep}
      onMouseDown={keep}
      role="group"
      aria-label={t("keypad.secure")}
    >
      <div className="mb-2 flex items-center justify-between px-2">
        <span className="flex min-w-0 items-center gap-1.5 text-[12px] font-medium text-[#b9d3c4]">
          <IconShield size={14} className="shrink-0 text-[#e9b526]" />
          <span className="truncate">{active.label ?? t("keypad.secure")}</span>
        </span>
        <button
          type="button"
          onClick={() => {
            active.input?.blur();
            ctx.close();
          }}
          className="h-8 rounded-full bg-[#e9b526] px-4 text-[13px] font-bold text-[#062f1e]"
        >
          {t("keypad.done")}
        </button>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {KEYS.map((k, i) =>
          k === "" ? (
            <span key={i} />
          ) : (
            <button
              key={i}
              type="button"
              aria-label={k === "del" ? t("keypad.del") : k}
              onPointerDown={(e) => {
                e.preventDefault();
                press(k);
                if (k === "del") {
                  window.clearInterval(repeat.current);
                  repeat.current = window.setInterval(() => press("del"), 140);
                }
              }}
              onPointerUp={() => window.clearInterval(repeat.current)}
              onPointerLeave={() => window.clearInterval(repeat.current)}
              onPointerCancel={() => window.clearInterval(repeat.current)}
              className={cx(
                "flex h-[52px] items-center justify-center rounded-2xl text-[24px] font-bold transition-colors active:scale-[.97]",
                k === "del" ? "bg-transparent text-[#b9d3c4] active:bg-white/10" : "num bg-white/[.09] active:bg-white/20",
              )}
            >
              {k === "del" ? <IconBackspace size={24} /> : k}
            </button>
          ),
        )}
      </div>
    </div>
  );
}

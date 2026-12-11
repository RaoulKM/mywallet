"use client";

import type { ReactNode } from "react";
import { IconAlert, IconCheck, IconHourglass, IconPhone, IconRefund, IconSend, IconX } from "./icons";
import { cx } from "./ui";

export type Tone = "wait" | "phone" | "ok" | "fail" | "expired" | "refund" | "progress";

const tones: Record<Tone, { cls: string; Icon: typeof IconCheck; ring?: boolean }> = {
  phone: { cls: "bg-gold-soft text-gold-ink", Icon: IconPhone, ring: true },
  wait: { cls: "bg-gold-soft text-gold-ink", Icon: IconHourglass, ring: true },
  progress: { cls: "bg-brand-soft text-brand", Icon: IconSend, ring: true },
  ok: { cls: "bg-brand-soft text-brand", Icon: IconCheck },
  fail: { cls: "bg-danger-soft text-danger", Icon: IconX },
  expired: { cls: "bg-field text-muted", Icon: IconHourglass },
  refund: { cls: "bg-info-soft text-info", Icon: IconRefund },
};

/** Big status card used for MoMo operations (pending, success, failure, refund…). */
export function StatusScreen({
  tone,
  title,
  text,
  amount,
  children,
  footer,
  warn,
}: {
  tone: Tone;
  title: string;
  text: string;
  amount?: string;
  children?: ReactNode;
  footer?: ReactNode;
  warn?: boolean;
}) {
  const { cls, Icon, ring } = tones[tone];
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6">
      <div className="flex flex-col items-center gap-4 pt-4 text-center" aria-live="polite">
        <div className="relative flex h-28 w-28 items-center justify-center">
          {ring && (
            <svg className="mw-spin absolute inset-0" viewBox="0 0 112 112" aria-hidden="true">
              <circle cx="56" cy="56" r="52" fill="none" stroke="currentColor" strokeOpacity=".08" strokeWidth="4" />
              <path d="M56 4a52 52 0 0 1 52 52" fill="none" stroke="#B8E94A" strokeWidth="4" strokeLinecap="round" />
            </svg>
          )}
          <span className={cx("flex h-20 w-20 items-center justify-center rounded-[28px]", cls)}>{warn ? <IconAlert size={36} /> : <Icon size={36} />}</span>
        </div>
        <h1 className="text-[26px] font-extrabold tracking-tight">{title}</h1>
        {amount && <span className="num text-[34px] font-extrabold">{amount}</span>}
        <p className="max-w-md text-[15px] text-muted">{text}</p>
      </div>
      {children}
      {footer && <div className="flex flex-col gap-2.5">{footer}</div>}
    </div>
  );
}

"use client";

import { IconPhone } from "@/components/icons";
import { useI18n } from "@/i18n/I18nProvider";

/**
 * Shown while a MoMo collection (deposit, transfer payment) waits for the payer:
 * the MTN prompt on the phone, or *126# to approve the pending payment by hand.
 */
export function ApproveOnPhone({ amount }: { amount: string }) {
  const { t } = useI18n();
  const steps = [t("approve.step1", { amount }), t("approve.step2"), t("approve.step3")];
  return (
    <div className="overflow-hidden rounded-2xl border border-gold/40 bg-gold/10">
      <div className="flex items-center gap-2.5 border-b border-gold/30 px-5 py-3">
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold opacity-75" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-gold" />
        </span>
        <span className="text-[13.5px] font-bold text-ink">{t("approve.waiting")}</span>
      </div>
      <ol className="flex flex-col gap-3 px-5 py-4">
        {steps.map((s, i) => (
          <li key={i} className="flex gap-3 text-[14px] leading-relaxed text-ink">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-[12px] font-bold text-white">{i + 1}</span>
            <span>{s}</span>
          </li>
        ))}
      </ol>
      <div className="px-5 pb-4">
        <a
          href="tel:*126%23"
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-4 text-[14px] font-bold text-white transition-colors hover:opacity-90"
        >
          <IconPhone size={17} />
          {t("approve.dial")}
        </a>
      </div>
    </div>
  );
}

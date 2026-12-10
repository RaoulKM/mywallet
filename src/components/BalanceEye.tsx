"use client";

import { useI18n } from "@/i18n/I18nProvider";
import { useBalanceLock } from "@/lib/balanceLock";
import { IconEye, IconEyeOff } from "./icons";
import { cx } from "./ui";

/** Eye button on dark bands: asks for the secret code to show amounts, hides them again. */
export function BalanceEye({ className }: { className?: string }) {
  const { t } = useI18n();
  const { revealed, reveal, hide } = useBalanceLock();
  return (
    <button
      type="button"
      onClick={revealed ? hide : reveal}
      aria-label={revealed ? t("home.hideBalance") : t("home.showBalance")}
      className={cx("flex h-9 items-center gap-1.5 rounded-xl bg-white/12 px-2.5 text-[13px] font-semibold hover:bg-white/20", className)}
    >
      {revealed ? <IconEye size={18} /> : <IconEyeOff size={18} />}
      {!revealed && <span>{t("balance.tapToReveal")}</span>}
    </button>
  );
}

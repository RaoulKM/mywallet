"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { IconBack, IconShield } from "./icons";
import { LangSwitch, LogoMark, Wordmark } from "./brand";
import { cx } from "./ui";

/** Dark green band with the logo watermark, then a white sheet holding the form (mockup auth screens). */
export function AuthLayout({
  title,
  subtitle,
  children,
  back,
  onBack,
  steps,
}: {
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
  back?: string;
  onBack?: () => void;
  steps?: { labels: string[]; current: number };
}) {
  const { t } = useI18n();
  const backBtnClass = "flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-white hover:bg-white/20";
  return (
    <div className="mw-themed wm-dark flex min-h-dvh flex-col lg:flex-row">
      {/* Brand panel: full height on desktop, top band on mobile */}
      <div className="flex flex-col gap-5 px-6 pb-8 pt-6 text-white lg:sticky lg:top-0 lg:h-dvh lg:w-[46%] lg:justify-between lg:gap-8 lg:px-12 lg:py-10 xl:px-16">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <LogoMark size={44} />
            <Wordmark className="text-[20px] text-white" />
          </Link>
          <LangSwitch dark />
        </div>
        <div className="flex flex-col gap-2 pt-3 lg:hidden">
          <h1 className="text-[24px] font-semibold leading-tight tracking-tight">{title}</h1>
          {subtitle && <p className="text-[14.5px] text-mist">{subtitle}</p>}
        </div>
        <div className="hidden flex-col gap-8 lg:flex">
          <div className="flex max-w-lg flex-col gap-4">
            <p className="text-[38px] font-semibold leading-[1.12] tracking-tight xl:text-[44px]">
              {t("auth.heroLine1")} <span className="text-gold">{t("auth.heroLine2")}</span>
            </p>
            <p className="max-w-md text-[15px] text-mist">{t("auth.heroText")}</p>
          </div>
        </div>
        <div className="hidden flex-wrap gap-2 lg:flex">
          {[t("auth.chipPin"), t("auth.chipLogout"), t("auth.chipEncrypted")].map((c) => (
            <span key={c} className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 py-1.5 text-[12.5px] text-mist">
              <IconShield size={14} className="text-gold" />
              {c}
            </span>
          ))}
        </div>
      </div>

      <div className="flex flex-1 flex-col rounded-t-[28px] bg-surface lg:items-center lg:justify-center lg:rounded-none lg:rounded-l-[32px] lg:bg-ground">
        <div className="flex w-full max-w-[460px] flex-1 flex-col gap-6 px-5 pb-8 pt-7 lg:flex-none lg:px-0 lg:py-12">
          {(back || onBack) && (
            <div>
              {onBack ? (
                <button onClick={onBack} aria-label={t("common.back")} className={cx(backBtnClass, "bg-field text-ink hover:bg-line")}>
                  <IconBack size={20} />
                </button>
              ) : (
                <Link href={back!} aria-label={t("common.back")} className={cx(backBtnClass, "bg-field text-ink hover:bg-line")}>
                  <IconBack size={20} />
                </Link>
              )}
            </div>
          )}
          {steps && (
            <ol className="flex gap-2" aria-label="steps">
              {steps.labels.map((l, i) => (
                <li key={l + i} className="flex flex-1 flex-col gap-1.5">
                  <span className={cx("h-1.5 rounded-full", i <= steps.current ? "bg-brand" : "bg-line")} />
                  <span className={cx("text-[12px] font-semibold", i === steps.current ? "text-brand" : "text-muted")}>{l}</span>
                </li>
              ))}
            </ol>
          )}
          <div className="hidden flex-col gap-2 lg:flex">
            <h2 className="text-[26px] font-semibold tracking-tight">{title}</h2>
            {subtitle && <p className="text-[15px] text-muted">{subtitle}</p>}
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { Avatar } from "@/components/AppShell";
import { HistoryRow, LoadError, Loading, SavingsCard } from "@/components/blocks";
import { LangSwitch } from "@/components/brand";
import { IconClock, IconDown, IconEye, IconEyeOff, IconHourglass, IconLock, IconPlus, IconSafe, IconSend, IconUnlock, IconUp } from "@/components/icons";
import { ButtonLink, cx, EmptyState } from "@/components/ui";
import { useI18n } from "@/i18n/I18nProvider";
import { amountOnly } from "@/lib/format";
import type { HomeData } from "@/lib/types";
import { useApi } from "@/lib/useApi";

export default function HomePage() {
  const { t, locale } = useI18n();
  const { data, error, loading, reload } = useApi<HomeData>("/home");
  const [hidden, setHidden] = useState(false);

  if (loading && !data) return <Loading />;
  if (error && !data) return <LoadError error={error} onRetry={reload} />;
  if (!data) return null;

  const available = data.savings.filter((s) => !s.is_locked).reduce((a, s) => a + s.balance, 0);
  const locked = data.savings_total - available;
  const show = (n: number) => (hidden ? "••••••" : amountOnly(n, locale));

  const actions = [
    { href: "/deposit", label: t("home.actions.save"), Icon: IconUp, cls: "bg-brand-soft text-brand" },
    { href: "/withdraw", label: t("home.actions.withdraw"), Icon: IconDown, cls: "bg-brand-soft text-brand" },
    { href: "/transfer", label: t("home.actions.send"), Icon: IconSend, cls: "bg-gold-soft text-gold-ink" },
    { href: "/history", label: t("home.actions.history"), Icon: IconClock, cls: "bg-field text-ink" },
  ];

  return (
    <div className="flex flex-col gap-7">
      {/* Balance band */}
      <section className="wm-dark -mx-5 -mt-6 flex flex-col gap-5 rounded-b-[30px] px-5 pb-6 pt-5 text-white lg:mx-0 lg:mt-0 lg:rounded-[30px] lg:px-8 lg:py-7">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link href="/profile" aria-label={t("nav.profile")} className="lg:hidden">
              <Avatar size={44} />
            </Link>
            <div className="flex flex-col">
              <span className="text-[13px] text-mist">{t("home.hello", { name: data.user.first_name })}</span>
              <span className="text-[18px] font-extrabold">
                My<span className="text-gold">Wallet</span>
              </span>
            </div>
          </div>
          <div className="lg:hidden">
            <LangSwitch dark />
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[14px] text-mist">{t("home.totalSaved")}</span>
            <button
              onClick={() => setHidden((h) => !h)}
              aria-label={hidden ? t("home.showBalance") : t("home.hideBalance")}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/12 hover:bg-white/20"
            >
              {hidden ? <IconEyeOff size={18} /> : <IconEye size={18} />}
            </button>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="num text-[38px] font-extrabold lg:text-[44px]">{show(data.savings_total)}</span>
            <span className="text-[16px] font-bold text-gold">{data.currency}</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 lg:max-w-md">
            <div className="flex flex-col gap-0.5 rounded-2xl border border-white/12 bg-white/8 px-3 py-2.5">
              <span className="flex items-center gap-1.5 text-[12px] text-mist">
                <IconUnlock size={14} className="text-gold" />
                {t("home.available")}
              </span>
              <span className="num text-[16px] font-bold">{show(available)}</span>
            </div>
            <div className="flex flex-col gap-0.5 rounded-2xl border border-white/12 bg-white/8 px-3 py-2.5">
              <span className="flex items-center gap-1.5 text-[12px] text-mist">
                <IconLock size={14} className="text-gold" />
                {t("home.locked")}
              </span>
              <span className="num text-[16px] font-bold">{show(locked)}</span>
            </div>
          </div>
        </div>
      </section>

      {data.pending_operations > 0 && (
        <Link href="/history" className="flex items-center gap-3 rounded-2xl bg-gold-soft px-4 py-3 text-[14px] font-semibold text-gold-ink">
          <IconHourglass size={18} />
          {t("home.pendingOps", { n: data.pending_operations })}
        </Link>
      )}

      {/* Quick actions */}
      <section className="grid grid-cols-4 gap-2 lg:max-w-xl">
        {actions.map(({ href, label, Icon, cls }) => (
          <Link key={href} href={href} className="group flex flex-col items-center gap-1.5 text-[13px] font-semibold">
            <span className={cx("flex h-14 w-14 items-center justify-center rounded-[18px] transition-transform group-hover:-translate-y-0.5", cls)}>
              <Icon size={24} />
            </span>
            {label}
          </Link>
        ))}
      </section>

      <div className="grid gap-7 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[18px] font-bold">{t("home.mySavings")}</h2>
            {data.savings.length > 0 && (
              <Link href="/savings" className="text-[14px] font-semibold text-brand">
                {t("common.seeAll")}
              </Link>
            )}
          </div>
          {data.savings.length === 0 ? (
            <EmptyState
              icon={<IconSafe size={26} />}
              title={t("home.noSavings")}
              text={t("home.noSavingsText")}
              action={
                <ButtonLink href="/savings/new" className="mt-1">
                  <IconPlus size={18} />
                  {t("home.createSavings")}
                </ButtonLink>
              }
            />
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              {data.savings.slice(0, 4).map((s) => (
                <SavingsCard key={s.id} s={s} hidden={hidden} />
              ))}
            </div>
          )}
        </section>

        <section className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <h2 className="text-[18px] font-bold">{t("home.recentActivity")}</h2>
            <Link href="/history" className="text-[14px] font-semibold text-brand">
              {t("nav.history")}
            </Link>
          </div>
          {data.recent.length === 0 ? (
            <p className="py-6 text-[14px] text-muted">{t("home.noActivity")}</p>
          ) : (
            <div className="-mx-2 flex flex-col">
              {data.recent.map((i) => (
                <HistoryRow key={i.type + i.reference} item={i} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

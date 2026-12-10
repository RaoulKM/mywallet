"use client";

import { LoadError, Loading, SavingsCard } from "@/components/blocks";
import { IconPlus, IconSafe } from "@/components/icons";
import { ButtonLink, EmptyState, PageHeader } from "@/components/ui";
import { useI18n } from "@/i18n/I18nProvider";
import { money } from "@/lib/format";
import type { SavingsAccount } from "@/lib/types";
import { useApi } from "@/lib/useApi";

export default function SavingsPage() {
  const { t, locale } = useI18n();
  const { data, error, loading, reload } = useApi<{ data: SavingsAccount[] }>("/savings");
  const list = data?.data ?? [];
  const active = list.filter((s) => s.status === "active");
  const closed = list.filter((s) => s.status !== "active");
  const total = active.reduce((a, s) => a + s.balance, 0);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("savings.title")}
        subtitle={t("savings.subtitle")}
        action={
          <ButtonLink href="/savings/new" className="hidden h-11 sm:inline-flex">
            <IconPlus size={18} />
            {t("savings.new")}
          </ButtonLink>
        }
      />
      {loading && !data ? (
        <Loading />
      ) : error && !data ? (
        <LoadError error={error} onRetry={reload} />
      ) : active.length === 0 && closed.length === 0 ? (
        <EmptyState
          icon={<IconSafe size={26} />}
          title={t("home.noSavings")}
          text={t("home.noSavingsText")}
          action={
            <ButtonLink href="/savings/new">
              <IconPlus size={18} />
              {t("home.createSavings")}
            </ButtonLink>
          }
        />
      ) : (
        <>
          <div className="wm-dark flex items-center justify-between rounded-[24px] px-6 py-5 text-white">
            <span className="text-[14px] text-mist">{t("home.totalSaved")}</span>
            <span className="num text-[26px] font-extrabold">{money(total, locale)}</span>
          </div>
          <ButtonLink href="/savings/new" className="sm:hidden">
            <IconPlus size={18} />
            {t("savings.new")}
          </ButtonLink>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {active.map((s) => (
              <SavingsCard key={s.id} s={s} />
            ))}
          </div>
          {closed.length > 0 && (
            <>
              <h2 className="text-[16px] font-bold text-muted">{t("savings.closed")}</h2>
              <div className="grid grid-cols-2 gap-3 opacity-70 md:grid-cols-3">
                {closed.map((s) => (
                  <SavingsCard key={s.id} s={s} />
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

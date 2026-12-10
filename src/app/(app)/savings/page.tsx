"use client";

import { LoadError, Loading, SavingsCard } from "@/components/blocks";
import { IconPlus, IconSafe } from "@/components/icons";
import { ButtonLink, EmptyState, PageHeader } from "@/components/ui";
import { useI18n } from "@/i18n/I18nProvider";
import { money } from "@/lib/format";
import type { SavingsAccount } from "@/lib/types";
import { useApi } from "@/lib/useApi";
import { useBalanceLock } from "@/lib/balanceLock";
import { BalanceEye } from "@/components/BalanceEye";

export default function SavingsPage() {
  const { t, locale } = useI18n();
  const { data, error, loading, reload } = useApi<{ data: SavingsAccount[] }>("/savings");
  const list = data?.data ?? [];
  const active = list.filter((s) => s.status === "active");
  const closed = list.filter((s) => s.status !== "active");
  const total = active.reduce((a, s) => a + s.balance, 0);
  const { revealed, mask } = useBalanceLock();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("savings.title")}
        subtitle={t("savings.subtitle")}
        action={
          <span className="hidden sm:block">
            <ButtonLink href="/savings/new" variant="gold" className="h-11 whitespace-nowrap px-4">
              <IconPlus size={18} />
              {t("savings.new")}
            </ButtonLink>
          </span>
        }
      >
        {data && active.length > 0 && (
          <div className="flex items-center justify-between rounded-[20px] bg-white/10 px-5 py-4">
            <span className="flex flex-col gap-1">
              <span className="text-[14px] text-mist">{t("home.totalSaved")}</span>
              <span className="num text-[24px] font-extrabold">{mask(money(total, locale))}</span>
            </span>
            <BalanceEye />
          </div>
        )}
      </PageHeader>
      {loading && !data ? (
        <Loading variant="cards" />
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
          <ButtonLink href="/savings/new" className="sm:hidden">
            <IconPlus size={18} />
            {t("savings.new")}
          </ButtonLink>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {active.map((s) => (
              <SavingsCard hidden={!revealed} key={s.id} s={s} />
            ))}
          </div>
          {closed.length > 0 && (
            <>
              <h2 className="text-[16px] font-bold text-muted">{t("savings.closed")}</h2>
              <div className="grid grid-cols-2 gap-3 opacity-70 md:grid-cols-3">
                {closed.map((s) => (
                  <SavingsCard hidden={!revealed} key={s.id} s={s} />
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

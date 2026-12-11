"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LoadError, Loading, SavingsPotCard } from "@/components/blocks";
import { BalanceEye } from "@/components/BalanceEye";
import { IconInfo, IconPlus, IconSafe } from "@/components/icons";
import { SavingsForm, savingsPayload } from "@/components/SavingsForm";
import { ButtonLink, Card, cx, EmptyState } from "@/components/ui";
import { useI18n } from "@/i18n/I18nProvider";
import { api } from "@/lib/api";
import { useBalanceLock } from "@/lib/balanceLock";
import type { SavingsAccount, SavingsTransaction } from "@/lib/types";
import { useApi } from "@/lib/useApi";

type Tab = "all" | "libre" | "bloquee" | "closed";

export default function SavingsPage() {
  const { t } = useI18n();
  const router = useRouter();
  const { data, error, loading, reload } = useApi<{ data: SavingsAccount[] }>("/savings");
  const list = data?.data ?? [];
  const [tab, setTab] = useState<Tab>("all");
  const { revealed } = useBalanceLock();
  const active = list.filter((s) => s.status === "active");
  const closed = list.filter((s) => s.status !== "active");
  const shown = tab === "closed" ? closed : tab === "all" ? active : active.filter((s) => s.type === tab);
  const tabs: [Tab, string][] = [
    ["all", t("savings.tabs.all")],
    ["libre", t("savings.tabs.libre")],
    ["bloquee", t("savings.tabs.bloquee")],
    ...(closed.length ? ([["closed", t("savings.tabs.closed")]] as [Tab, string][]) : []),
  ];

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="flex min-w-0 flex-col gap-5">
        <h1 className="text-[22px] font-semibold lg:hidden">{t("savings.title")}</h1>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="tablist" aria-label={t("savings.title")} className="flex flex-wrap items-center gap-1 rounded-2xl border border-line bg-surface p-1">
            {tabs.map(([k, label]) => (
              <button
                key={k}
                role="tab"
                aria-selected={tab === k}
                onClick={() => setTab(k)}
                className={cx("h-9 rounded-xl px-3.5 text-[13.5px] font-semibold transition-colors", tab === k ? "bg-brand text-white" : "text-muted hover:text-ink")}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <BalanceEye />
            <ButtonLink href="/savings/new" className="h-11 whitespace-nowrap px-4">
              <IconPlus size={18} />
              {t("savings.new")}
            </ButtonLink>
          </div>
        </div>
        {loading && !data ? (
          <Loading variant="cards" />
        ) : error && !data ? (
          <LoadError error={error} onRetry={reload} />
        ) : list.length === 0 ? (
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
        ) : shown.length === 0 ? (
          <p className="rounded-[20px] border border-dashed border-line px-5 py-10 text-center text-[14px] text-muted">{t("savings.noneInTab")}</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
            {shown.map((s) => (
              <SavingsPotCard key={s.id} s={s} hidden={!revealed} />
            ))}
          </div>
        )}
      </div>

      {/* Side panel: quick create + tip (v2 mockup) */}
      <aside className="hidden flex-col gap-4 lg:flex lg:sticky lg:top-6">
        <Card className="p-5">
          <h2 className="mb-4 text-[16px] font-semibold">{t("home.createSavings")}</h2>
          <SavingsForm
            compact
            submitLabel={t("savings.form.create")}
            onSubmit={async (v) => {
              const res = await api.post<{ savings: SavingsAccount; deposit: SavingsTransaction | null }>("/savings", savingsPayload(v, false));
              router.push(res.deposit ? `/operations/${res.deposit.reference}` : `/savings/${res.savings.id}`);
            }}
          />
        </Card>
        <div className="flex gap-3 rounded-[20px] bg-gold-soft p-4 text-gold-ink">
          <IconInfo size={18} className="mt-0.5 shrink-0" />
          <span className="flex flex-col gap-0.5 text-[13px] leading-snug">
            <span className="font-semibold">{t("savings.tipTitle")}</span>
            {t("savings.tipText")}
          </span>
        </div>
      </aside>
    </div>
  );
}

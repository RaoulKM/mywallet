"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Avatar } from "@/components/AppShell";
import { Carousel, HistoryRow, itemHref, LoadError, Loading, SavingsTile } from "@/components/blocks";
import { BalanceEye } from "@/components/BalanceEye";
import { IconDown, IconHourglass, IconPlus, IconSafe, IconSend, IconUp } from "@/components/icons";
import { NotificationBell } from "@/components/Notifications";
import { ButtonLink, cx, EmptyState, StatusBadge } from "@/components/ui";
import { useI18n } from "@/i18n/I18nProvider";
import { amountOnly, dateTime, initials, money, todayIso } from "@/lib/format";
import type { HistoryItem, HomeData, RecentRecipient } from "@/lib/types";
import { useApi } from "@/lib/useApi";
import { useBalanceLock } from "@/lib/balanceLock";

export default function HomePage() {
  const { t, locale } = useI18n();
  const router = useRouter();
  const { data, error, loading, reload } = useApi<HomeData>("/home");
  const monthStart = useMemo(() => todayIso().slice(0, 8) + "01", []);
  const month = useApi<{ data: HistoryItem[] }>(`/history?from=${monthStart}&per_page=100`);
  const recents = useApi<{ data: RecentRecipient[] }>("/transfers/recipients/recent");
  const { revealed, mask } = useBalanceLock();
  const hidden = !revealed;
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");

  const stats = useMemo(() => {
    const ok = (month.data?.data ?? []).filter((i) => i.status === "successful");
    const sum = (type: HistoryItem["type"]) => ok.filter((i) => i.type === type).reduce((a, i) => a + i.amount, 0);
    return { saved: sum("deposit"), sent: sum("transfer_out"), withdrawn: sum("withdrawal") };
  }, [month.data]);

  if (loading && !data) return <Loading variant="home" />;
  if (error && !data) return <LoadError error={error} onRetry={reload} />;
  if (!data) return null;

  const available = data.savings.filter((s) => !s.is_locked).reduce((a, s) => a + s.balance, 0);
  const show = (n: number) => mask(amountOnly(n, locale));
  const maxStat = Math.max(1, stats.saved, stats.sent, stats.withdrawn);

  const quickSend = (e: React.FormEvent) => {
    e.preventDefault();
    const q = new URLSearchParams();
    if (to) q.set("to", to.replace(/\D/g, ""));
    if (amount) q.set("amount", amount.replace(/\D/g, ""));
    router.push(`/transfer${q.size ? `?${q}` : ""}`);
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="flex min-w-0 flex-col gap-5">
        {/* Balance hero */}
        <section className="wm-dark -mx-5 -mt-6 flex flex-col gap-5 rounded-b-[28px] px-5 pb-6 pt-5 text-white lg:mx-0 lg:mt-0 lg:rounded-[24px] lg:px-7 lg:py-6">
          <div className="flex items-center justify-between gap-3 lg:hidden">
            <div className="flex items-center gap-3">
              <Link href="/profile" aria-label={t("nav.profile")}>
                <Avatar size={40} className="rounded-xl" />
              </Link>
              <div className="flex flex-col leading-tight">
                <span className="text-[12px] text-mist">{t("home.hello", { name: "" }).replace(/[,\s]+$/, ",")}</span>
                <span className="text-[15px] font-semibold">{data.user.full_name}</span>
              </div>
            </div>
            <NotificationBell dark />
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2 text-[12.5px] text-mist">
              {t("home.totalWallet")}
              <BalanceEye />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="num text-[34px] font-semibold lg:text-[40px]">{show(data.savings_total)}</span>
              <span className="text-[14px] font-medium text-mist">FCFA</span>
            </div>
            <span className="text-[12.5px] text-mist">
              {t("home.savedAvail", { saved: show(data.savings_total) + " FCFA", avail: show(available) + " FCFA" })}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap">
            <Link href="/deposit" className="mw-press inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gold px-4 text-[13.5px] font-semibold text-forest">
              <IconUp size={17} />
              {t("home.actions.save")}
            </Link>
            <Link href="/transfer" className="mw-press inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-white/14 px-4 text-[13.5px] font-semibold text-white hover:bg-white/22">
              <IconSend size={17} />
              {t("home.actions.send")}
            </Link>
            <Link href="/withdraw" className="mw-press inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-white/14 px-4 text-[13.5px] font-semibold text-white hover:bg-white/22">
              <IconDown size={17} />
              {t("home.actions.withdraw")}
            </Link>
          </div>
        </section>

        {data.pending_operations > 0 && (
          <Link href="/history" className="flex items-center gap-3 rounded-2xl bg-gold-soft px-4 py-3 text-[13.5px] font-semibold text-gold-ink">
            <IconHourglass size={18} />
            {t("home.pendingOps", { n: data.pending_operations })}
          </Link>
        )}

        {/* Savings carousel */}
        <section className="flex flex-col gap-3 rounded-[20px] lg:border lg:border-line lg:bg-surface lg:p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold">{t("home.mySavings")}</h2>
            <Link href="/savings" className="text-[13px] font-semibold text-brand">
              {t("common.seeAll")}
            </Link>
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
            <Carousel label={t("home.mySavings")} count={data.savings.length}>
              {data.savings.map((s) => (
                <SavingsTile key={s.id} s={s} hidden={hidden} />
              ))}
            </Carousel>
          )}
        </section>

        {/* Recent activity: table on desktop, list on mobile */}
        <section className="flex flex-col gap-2 rounded-[20px] border border-line bg-surface p-4 lg:p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold">{t("home.recentActivity")}</h2>
            <Link href="/history" className="text-[13px] font-semibold text-brand">
              {t("common.seeAll")}
            </Link>
          </div>
          {data.recent.length === 0 ? (
            <p className="py-6 text-[14px] text-muted">{t("home.noActivity")}</p>
          ) : (
            <>
              <div className="-mx-2 flex flex-col md:hidden">
                {data.recent.map((i) => (
                  <HistoryRow key={i.type + i.reference} item={i} />
                ))}
              </div>
              <table className="hidden w-full text-left text-[13px] md:table">
                <thead>
                  <tr className="border-b border-line text-[12px] text-muted">
                    <th className="py-2.5 font-medium">{t("home.colOperation")}</th>
                    <th className="py-2.5 font-medium">{t("home.colDate")}</th>
                    <th className="py-2.5 font-medium">{t("home.colStatus")}</th>
                    <th className="py-2.5 text-right font-medium">{t("home.colAmount")}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recent.map((i) => {
                    const positive = i.type === "deposit" || i.type === "transfer_in";
                    return (
                      <tr key={i.type + i.reference} className="border-b border-line last:border-0 hover:bg-field">
                        <td className="py-3 pr-3">
                          <Link href={itemHref(i)} className="font-medium hover:text-brand">
                            {i.label}
                          </Link>
                        </td>
                        <td className="py-3 pr-3 text-muted">{dateTime(i.created_at, locale)}</td>
                        <td className="py-3 pr-3">
                          <StatusBadge status={i.status} />
                        </td>
                        <td className={cx("num py-3 text-right font-semibold whitespace-nowrap", positive ? "text-brand" : "text-ink")}>
                          {positive ? "+" : "−"}
                          {amountOnly(i.amount, locale)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </>
          )}
        </section>
      </div>

      {/* Right column */}
      <aside className="flex flex-col gap-5">
        <form onSubmit={quickSend} className="flex flex-col gap-3 rounded-[20px] border border-line bg-surface p-5">
          <h2 className="text-[15px] font-semibold">{t("home.quickTransfer")}</h2>
          {(recents.data?.data.length ?? 0) > 0 && (
            <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
              {recents.data!.data.slice(0, 6).map((r) => {
                const local = r.phone.replace(/^237/, "");
                const parts = (r.name ?? "").split(" ");
                return (
                  <button
                    key={r.phone}
                    type="button"
                    title={r.name ?? r.phone}
                    onClick={() => setTo(local)}
                    className={cx(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-[12px] font-semibold",
                      to === local ? "border-brand bg-brand-soft text-brand" : "border-line bg-field text-ink",
                    )}
                  >
                    {r.name ? initials(parts[0], parts[1]) : local.slice(-2)}
                  </button>
                );
              })}
            </div>
          )}
          <label className="flex flex-col gap-1.5 text-[12.5px] text-muted">
            {t("home.quickNumber")}
            <input
              inputMode="numeric"
              value={to}
              onChange={(e) => setTo(e.target.value.replace(/[^\d ]/g, "").slice(0, 12))}
              placeholder="6 77 12 34 56"
              className="h-11 rounded-xl border border-line bg-surface px-3 text-[14px] text-ink outline-none focus:border-brand"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-[12.5px] text-muted">
            {t("home.quickAmount")}
            <input
              inputMode="numeric"
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/\D/g, "").slice(0, 9))}
              placeholder="25 000"
              className="h-11 rounded-xl border border-line bg-surface px-3 text-[14px] text-ink outline-none focus:border-brand"
            />
          </label>
          <span className="text-[11.5px] text-muted">{t("home.quickHint")}</span>
          <button type="submit" className="mw-press inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand text-[14px] font-semibold text-white hover:bg-brand-strong">
            <IconSend size={17} />
            {t("home.quickSend")}
          </button>
        </form>

        <section className="flex flex-col gap-4 rounded-[20px] border border-line bg-surface p-5">
          <h2 className="text-[15px] font-semibold">{t("home.thisMonth")}</h2>
          {[
            { label: t("home.monthSaved"), v: stats.saved, cls: "bg-brand" },
            { label: t("home.monthSent"), v: stats.sent, cls: "bg-gold" },
            { label: t("home.monthWithdrawn"), v: stats.withdrawn, cls: "bg-forest-2/60" },
          ].map((r) => (
            <div key={r.label} className="flex flex-col gap-1.5">
              <div className="flex justify-between text-[12.5px]">
                <span className="text-muted">{r.label}</span>
                <span className="num font-semibold">{hidden ? "••••" : money(r.v, locale, "FCFA")}</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-field">
                <div className={cx("h-full rounded-full", r.cls)} style={{ width: `${hidden ? 0 : Math.round((r.v / maxStat) * 100)}%` }} />
              </div>
            </div>
          ))}
        </section>
      </aside>
    </div>
  );
}

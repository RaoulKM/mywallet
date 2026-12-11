"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { HistoryRow, itemHref, LoadError, Loading } from "@/components/blocks";
import { IconDown, IconFile, IconFilter, IconX } from "@/components/icons";
import { Alert, Button, cx, Modal, PageHeader, StatusBadge, TextInput } from "@/components/ui";
import { useI18n } from "@/i18n/I18nProvider";
import { api, download, qs } from "@/lib/api";
import { date, dateTime, money, todayIso } from "@/lib/format";
import type { HistoryItem, HistoryType } from "@/lib/types";

const PER_PAGE = 20;
const STATUSES = ["pending", "successful", "failed", "expired", "disbursing", "refund_pending", "refunded", "refund_failed"];

export default function HistoryPage() {
  return (
    <Suspense fallback={<Loading />}>
      <History />
    </Suspense>
  );
}

function History() {
  const { t, locale, errorMessage } = useI18n();
  const [type, setType] = useState<HistoryType | "all">("all");
  const [status, setStatus] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [q, setQ] = useState("");
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [summary, setSummary] = useState<{ month: string; in: number; out: number; count: number; fees: number } | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);

  const load = useCallback(
    async (p: number) => {
      setLoading(true);
      try {
        const res = await api.get<{ data: HistoryItem[]; meta: { total: number }; summary?: { month: string; in: number; out: number; count: number; fees: number } }>(
          `/history${qs({ type: type === "all" ? undefined : type, status, from, to, q: q || undefined, page: p, per_page: PER_PAGE })}`,
        );
        setItems((cur) => (p === 1 ? res.data : [...cur, ...res.data]));
        setTotal(res.meta.total);
        if (res.summary) setSummary(res.summary);
        setPage(p);
        setError(null);
      } catch (e) {
        setError(e);
      } finally {
        setLoading(false);
      }
    },
    [type, status, from, to, q],
  );

  // Top-bar search (?q=) and "Relevés et reçus" (?export=1) from the sidebar
  const params = useSearchParams();
  const router = useRouter();
  const monthName = new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-GB", { month: "long", timeZone: "Africa/Douala" }).format(
    summary ? new Date(summary.month + "T12:00:00") : new Date(2026, 0, 1),
  );
  const urlQ = params.get("q") ?? "";
  const urlExport = params.get("export") === "1";
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setQ(urlQ);
  }, [urlQ]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load(1);
  }, [load, locale]);

  // Compact filters: type chips inline, the rest in a sheet
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [draft, setDraft] = useState({ status: "", from: "", to: "" });
  const activeCount = (status ? 1 : 0) + (from || to ? 1 : 0);

  // Statement export
  const [exportOpen, setExportOpen] = useState(false);
  const [exFrom, setExFrom] = useState(todayIso(-30));
  const [exTo, setExTo] = useState(todayIso());
  const [exBusy, setExBusy] = useState<"" | "pdf" | "csv">("");
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (urlExport) setExportOpen(true);
  }, [urlExport]);
  const [exError, setExError] = useState("");

  async function exportStatement(format: "pdf" | "csv") {
    setExBusy(format);
    setExError("");
    try {
      await download(`/statements${qs({ from: exFrom, to: exTo, format })}`, `statement-${exFrom}-${exTo}.${format}`);
      setExportOpen(false);
    } catch (e) {
      setExError(errorMessage(e));
    } finally {
      setExBusy("");
    }
  }

  const typeOptions: { value: HistoryType | "all"; label: string }[] = [
    { value: "all", label: t("history.all") },
    { value: "deposit", label: t("history.types.deposit") },
    { value: "withdrawal", label: t("history.types.withdrawal") },
    { value: "transfer_out", label: t("history.types.transfer_out") },
    { value: "transfer_in", label: t("history.types.transfer_in") },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="lg:hidden">
        <PageHeader
          title={t("history.title")}
          subtitle={t("history.subtitle")}
          action={
            <Button variant="glass" className="h-11 px-4" onClick={() => setExportOpen(true)} aria-label={t("history.export")}>
              <IconFile size={18} />
            </Button>
          }
        />
      </div>

      {/* Month summary (v2 web mockup) */}
      {summary && (
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {[
            [t("history.sumIn", { m: monthName }), `+${money(summary.in, locale, "FCFA")}`],
            [t("history.sumOut", { m: monthName }), `-${money(summary.out, locale, "FCFA")}`],
            [t("history.sumCount"), String(summary.count)],
            [t("history.sumFees"), money(summary.fees, locale, "FCFA")],
          ].map(([l, v]) => (
            <div key={l} className="flex flex-col gap-1 rounded-[18px] border border-line bg-surface px-4 py-3.5">
              <span className="text-[12.5px] text-muted">{l}</span>
              <span className="num text-[19px] font-semibold">{v}</span>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-2.5">
        <div className="flex items-center gap-2">
          <div className="-my-1 min-w-0 flex-1 overflow-x-auto py-1 [scrollbar-width:none]">
            <div role="radiogroup" aria-label={t("history.filters")} className="flex w-max gap-2">
              {typeOptions.map((o) => (
                <button
                  key={o.value}
                  type="button"
                  role="radio"
                  aria-checked={type === o.value}
                  onClick={() => setType(o.value)}
                  className={cx(
                    "h-9 shrink-0 rounded-full px-3.5 text-[13.5px] font-semibold whitespace-nowrap transition-colors",
                    type === o.value ? "bg-forest text-white dark:bg-brand" : "border border-line bg-surface text-ink hover:border-brand/40",
                  )}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setDraft({ status, from, to });
              setFiltersOpen(true);
            }}
            className={cx(
              "relative inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[13.5px] font-semibold transition-colors",
              activeCount ? "border-brand bg-brand-soft text-brand" : "border-line bg-surface text-ink hover:border-brand/40",
            )}
          >
            <IconFilter size={17} />
            <span className="hidden sm:inline">{t("history.filters")}</span>
            {activeCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[11px] font-bold text-white">{activeCount}</span>
            )}
          </button>
          <span className="hidden items-center gap-2 lg:flex">
            {(["pdf", "csv"] as const).map((f) => (
              <Button key={f} variant="secondary" className="h-9 px-3.5 text-[13.5px]" loading={exBusy === f} disabled={!!exBusy} onClick={() => exportStatement(f)}>
                <IconDown size={16} />
                {f === "pdf" ? t("history.pdfShort") : t("history.excel")}
              </Button>
            ))}
          </span>
        </div>
        {(activeCount > 0 || q) && (
          <div className="flex flex-wrap gap-2">
            {q && <Chip onRemove={() => setQ("")}>« {q} »</Chip>}
            {status && <Chip onRemove={() => setStatus("")}>{t(`status.${status}`)}</Chip>}
            {(from || to) && (
              <Chip
                onRemove={() => {
                  setFrom("");
                  setTo("");
                }}
              >
                {from ? date(from, locale) : "…"} → {to ? date(to, locale) : "…"}
              </Chip>
            )}
          </div>
        )}
      </div>

      {error && !items.length ? (
        <LoadError error={error} onRetry={() => load(1)} />
      ) : loading && !items.length ? (
        <Loading />
      ) : items.length === 0 ? (
        <p className="rounded-[20px] border border-dashed border-line px-6 py-10 text-center text-[14px] text-muted">{t("history.empty")}</p>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="-mx-2 flex flex-col lg:hidden">
            {items.map((i) => (
              <HistoryRow key={i.type + i.reference} item={i} />
            ))}
          </div>
          <div className="hidden overflow-hidden rounded-[22px] border border-line bg-surface lg:block">
            <table className="w-full text-[13.5px]">
              <thead>
                <tr className="border-b border-line text-left text-[12px] text-muted">
                  <th className="px-5 py-3 font-medium">{t("history.colRef")}</th>
                  <th className="px-3 py-3 font-medium">{t("history.colOp")}</th>
                  <th className="px-3 py-3 font-medium">{t("history.colDate")}</th>
                  <th className="px-3 py-3 font-medium">{t("common.status")}</th>
                  <th className="px-3 py-3 text-right font-medium">{t("history.colAmount")}</th>
                  <th className="px-5 py-3 text-right font-medium">{t("history.colReceipt")}</th>
                </tr>
              </thead>
              <tbody>
                {items.map((i) => {
                  const plus = i.type === "deposit" || i.type === "transfer_in";
                  return (
                    <tr key={i.type + i.reference} className="cursor-pointer border-b border-line last:border-0 hover:bg-field/60" onClick={() => router.push(itemHref(i))}>
                      <td className="num px-5 py-3 text-[12.5px] text-muted">{i.reference}</td>
                      <td className="px-3 py-3 font-medium">{i.label}</td>
                      <td className="px-3 py-3 text-muted">{dateTime(i.created_at, locale)}</td>
                      <td className="px-3 py-3">
                        <StatusBadge status={i.status} />
                      </td>
                      <td className="num px-3 py-3 text-right font-semibold whitespace-nowrap">
                        {plus ? "+" : "-"}
                        {money(i.amount, locale, "").trim()}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          type="button"
                          aria-label={t("history.colReceipt")}
                          disabled={i.status !== "successful" && i.status !== "refunded"}
                          onClick={(e) => {
                            e.stopPropagation();
                            download(`/receipts/${i.reference}?format=pdf`, `receipt-${i.reference}.pdf`).catch(() => undefined);
                          }}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-brand hover:bg-brand-soft disabled:text-muted disabled:opacity-40"
                        >
                          <IconDown size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="flex items-center justify-between border-t border-line px-5 py-3 text-[12.5px] text-muted">
              <span>{t("history.countOf", { n: items.length, total })}</span>
              {items.length < total && (
                <button type="button" onClick={() => load(page + 1)} className="font-semibold text-brand hover:underline">
                  {t("history.loadMore")}
                </button>
              )}
            </div>
          </div>
          {items.length < total && (
            <Button variant="secondary" loading={loading} onClick={() => load(page + 1)} className="self-center lg:hidden">
              {t("history.loadMore")}
            </Button>
          )}
        </div>
      )}

      <Modal open={filtersOpen} onClose={() => setFiltersOpen(false)} title={t("history.filtersTitle")}>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-semibold text-muted">{t("common.status")}</span>
            <div className="flex flex-wrap gap-2">
              {["", ...STATUSES].map((st) => (
                <button
                  key={st || "all"}
                  type="button"
                  onClick={() => setDraft((d) => ({ ...d, status: st }))}
                  className={cx(
                    "h-9 rounded-full px-3.5 text-[13.5px] font-semibold transition-colors",
                    draft.status === st ? "bg-forest text-white dark:bg-brand" : "border border-line bg-surface text-ink hover:border-brand/40",
                  )}
                >
                  {st ? t(`status.${st}`) : t("history.allStatuses")}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-semibold text-muted">{t("history.period")}</span>
            <div className="grid grid-cols-2 gap-3">
              <TextInput
                label={t("history.from")}
                type="date"
                value={draft.from}
                max={draft.to || undefined}
                onChange={(e) => setDraft((d) => ({ ...d, from: e.target.value }))}
                className="h-11 px-3 text-[14px]"
              />
              <TextInput
                label={t("history.to")}
                type="date"
                value={draft.to}
                min={draft.from || undefined}
                onChange={(e) => setDraft((d) => ({ ...d, to: e.target.value }))}
                className="h-11 px-3 text-[14px]"
              />
            </div>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-2.5 pt-1">
            <Button variant="secondary" onClick={() => setDraft({ status: "", from: "", to: "" })}>
              {t("history.resetFilters")}
            </Button>
            <Button
              onClick={() => {
                setStatus(draft.status);
                setFrom(draft.from);
                setTo(draft.to);
                setFiltersOpen(false);
              }}
            >
              {t("history.showResults")}
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={exportOpen} onClose={() => setExportOpen(false)} title={t("history.exportTitle")}>
        <div className="flex flex-col gap-4">
          <p className="text-[14px] text-muted">{t("history.exportText")}</p>
          <div className="grid grid-cols-2 gap-3">
            <TextInput label={t("history.from")} type="date" value={exFrom} max={exTo} onChange={(e) => setExFrom(e.target.value)} />
            <TextInput label={t("history.to")} type="date" value={exTo} min={exFrom} onChange={(e) => setExTo(e.target.value)} />
          </div>
          {exError && <Alert>{exError}</Alert>}
          <div className="grid grid-cols-2 gap-2.5">
            <Button loading={exBusy === "pdf"} disabled={!!exBusy} onClick={() => exportStatement("pdf")}>
              {t("history.pdf")}
            </Button>
            <Button variant="secondary" loading={exBusy === "csv"} disabled={!!exBusy} onClick={() => exportStatement("csv")}>
              {t("history.csv")}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function Chip({ children, onRemove }: { children: React.ReactNode; onRemove: () => void }) {
  const { t } = useI18n();
  return (
    <span className="inline-flex h-8 items-center gap-1 rounded-full bg-brand-soft pl-3 pr-1 text-[12.5px] font-semibold text-brand">
      {children}
      <button type="button" onClick={onRemove} aria-label={t("common.close")} className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-brand/15">
        <IconX size={13} />
      </button>
    </span>
  );
}

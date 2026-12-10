"use client";

import { useCallback, useEffect, useState } from "react";
import { HistoryRow, LoadError, Loading } from "@/components/blocks";
import { IconFile } from "@/components/icons";
import { Alert, Button, Field, inputClass, Modal, PageHeader, Segmented, TextInput } from "@/components/ui";
import { useI18n } from "@/i18n/I18nProvider";
import { api, download, qs } from "@/lib/api";
import { todayIso } from "@/lib/format";
import type { HistoryItem, HistoryType } from "@/lib/types";

const PER_PAGE = 20;
const STATUSES = ["pending", "successful", "failed", "expired", "disbursing", "refund_pending", "refunded", "refund_failed"];

export default function HistoryPage() {
  const { t, locale, errorMessage } = useI18n();
  const [type, setType] = useState<HistoryType | "all">("all");
  const [status, setStatus] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);

  const load = useCallback(
    async (p: number) => {
      setLoading(true);
      try {
        const res = await api.get<{ data: HistoryItem[]; meta: { total: number } }>(
          `/history${qs({ type: type === "all" ? undefined : type, status, from, to, page: p, per_page: PER_PAGE })}`,
        );
        setItems((cur) => (p === 1 ? res.data : [...cur, ...res.data]));
        setTotal(res.meta.total);
        setPage(p);
        setError(null);
      } catch (e) {
        setError(e);
      } finally {
        setLoading(false);
      }
    },
    [type, status, from, to],
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load(1);
  }, [load, locale]);

  // Statement export
  const [exportOpen, setExportOpen] = useState(false);
  const [exFrom, setExFrom] = useState(todayIso(-30));
  const [exTo, setExTo] = useState(todayIso());
  const [exBusy, setExBusy] = useState<"" | "pdf" | "csv">("");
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
      <PageHeader
        title={t("history.title")}
        subtitle={t("history.subtitle")}
        action={
          <Button variant="glass" className="h-11 px-4" onClick={() => setExportOpen(true)} aria-label={t("history.export")}>
            <IconFile size={18} />
            <span className="hidden sm:inline">{t("history.export")}</span>
          </Button>
        }
      />

      <div className="flex flex-col gap-3">
        <Segmented options={typeOptions} value={type} onChange={setType} label={t("common.status")} />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="col-span-2 sm:col-span-1">
            <Field label={t("common.status")} htmlFor="st">
              <select id="st" value={status} onChange={(e) => setStatus(e.target.value)} className={inputClass + " h-11 text-[14px]"}>
                <option value="">{t("history.allStatuses")}</option>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {t(`status.${s}`)}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <TextInput
            label={t("history.from")}
            type="date"
            value={from}
            max={to || undefined}
            onChange={(e) => setFrom(e.target.value)}
            className="h-11 text-[14px]"
          />
          <TextInput
            label={t("history.to")}
            type="date"
            value={to}
            min={from || undefined}
            onChange={(e) => setTo(e.target.value)}
            className="h-11 text-[14px]"
          />
        </div>
      </div>

      {error && !items.length ? (
        <LoadError error={error} onRetry={() => load(1)} />
      ) : loading && !items.length ? (
        <Loading />
      ) : items.length === 0 ? (
        <p className="rounded-[20px] border border-dashed border-line px-6 py-10 text-center text-[14px] text-muted">{t("history.empty")}</p>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="-mx-2 flex flex-col">
            {items.map((i) => (
              <HistoryRow key={i.type + i.reference} item={i} />
            ))}
          </div>
          {items.length < total && (
            <Button variant="secondary" loading={loading} onClick={() => load(page + 1)} className="self-center">
              {t("history.loadMore")}
            </Button>
          )}
        </div>
      )}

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

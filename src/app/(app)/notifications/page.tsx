"use client";

import { useCallback, useEffect, useState } from "react";
import { LoadError } from "@/components/blocks";
import { IconBell, IconCheck } from "@/components/icons";
import { NotificationRow, useMarkRead } from "@/components/Notifications";
import { Button, cx, EmptyState, PageHeader } from "@/components/ui";
import { useI18n } from "@/i18n/I18nProvider";
import { api } from "@/lib/api";
import { useNotifications } from "@/lib/notifications";
import type { AppNotification, NotificationPage } from "@/lib/types";

type Filter = "all" | "unread" | "operations" | "savings" | "security";

function group(iso: string): "today" | "week" | "older" {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const t = new Date(iso).getTime();
  if (t >= start.getTime()) return "today";
  if (t >= start.getTime() - 6 * 86_400_000) return "week";
  return "older";
}

export default function NotificationsPage() {
  const { t, locale } = useI18n();
  const { unread, setUnread } = useNotifications();
  const markRead = useMarkRead();
  const [filter, setFilter] = useState<Filter>("all");
  const [items, setItems] = useState<AppNotification[] | null>(null);
  const [page, setPage] = useState(1);
  const [last, setLast] = useState(1);
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    async (p: number) => {
      try {
        const r = await api.get<NotificationPage>(`/notifications?filter=${filter}&per_page=20&page=${p}`);
        setItems((prev) => (p === 1 ? r.data : [...(prev ?? []), ...r.data]));
        setPage(r.meta.current_page);
        setLast(r.meta.last_page);
        setUnread(r.unread_count);
        setError(null);
      } catch (e) {
        setError(e);
      }
    },
    [filter, setUnread],
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setItems(null);
    load(1);
  }, [load, locale]);

  const readAll = async () => {
    setBusy(true);
    try {
      await api.post("/notifications/read-all");
      setUnread(0);
      setItems((prev) => prev?.map((n) => ({ ...n, read: true })) ?? null);
    } finally {
      setBusy(false);
    }
  };

  const open = (n: AppNotification) => {
    markRead(n);
    setItems((prev) => prev?.map((x) => (x.id === n.id ? { ...x, read: true } : x)) ?? null);
  };

  const tabs: { id: Filter; label: string }[] = [
    { id: "all", label: t("notif.all") },
    { id: "unread", label: unread ? `${t("notif.unread")} · ${unread}` : t("notif.unread") },
    { id: "operations", label: t("notif.operations") },
    { id: "savings", label: t("notif.savings") },
    { id: "security", label: t("notif.security") },
  ];

  const groups = (["today", "week", "older"] as const)
    .map((g) => ({ g, list: (items ?? []).filter((n) => group(n.created_at) === g) }))
    .filter((x) => x.list.length > 0);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t("notif.title")}
        subtitle={unread ? t("notif.unreadN", { n: unread }) : t("notif.allRead")}
        action={
          unread > 0 ? (
            <Button variant="glass" onClick={readAll} loading={busy} className="h-10 px-3.5 text-[13.5px]">
              <IconCheck size={16} />
              <span className="hidden sm:inline">{t("notif.readAll")}</span>
            </Button>
          ) : undefined
        }
      >
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-0.5 [scrollbar-width:none]">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              aria-pressed={filter === tab.id}
              className={cx(
                "h-9 shrink-0 rounded-full px-4 text-[13px] font-medium transition-colors",
                filter === tab.id ? "bg-white text-forest" : "bg-white/14 text-white hover:bg-white/22",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </PageHeader>

      {error && !items ? (
        <LoadError error={error} onRetry={() => load(1)} />
      ) : items === null ? (
        <div className="flex flex-col gap-2 rounded-[20px] bg-surface p-4">
          {[0, 1, 2, 3, 4].map((k) => (
            <div key={k} className="mw-skel h-14" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState icon={<IconBell size={26} />} title={t("notif.emptyTitle")} text={t("notif.empty")} />
      ) : (
        <div className="flex flex-col gap-4 lg:max-w-[760px]">
          {groups.map(({ g, list }) => (
            <section key={g} className="flex flex-col rounded-[20px] border border-line bg-surface px-2 py-3">
              <h2 className="px-3 pb-1 text-[15px] font-semibold">{t(`notif.group.${g}`)}</h2>
              <div className="flex flex-col divide-y divide-line">
                {list.map((n) => (
                  <NotificationRow key={n.id} n={n} onOpen={open} />
                ))}
              </div>
            </section>
          ))}
          {page < last && (
            <Button variant="secondary" onClick={() => load(page + 1)}>
              {t("history.loadMore")}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

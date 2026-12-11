"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { api } from "./api";
import type { AppNotification } from "./types";

interface Ctx {
  unread: number;
  setUnread: (n: number) => void;
  refresh: () => void;
}

const NotificationsContext = createContext<Ctx>({ unread: 0, setUnread: () => {}, refresh: () => {} });

/** Unread badge for the bell: refreshed every minute and when the tab comes back. */
export function NotificationsProvider({ children }: { children: ReactNode }) {
  const [unread, setUnread] = useState(0);
  const refresh = useCallback(() => {
    api
      .get<{ unread_count: number }>("/notifications/unread-count")
      .then((r) => setUnread(r.unread_count))
      .catch(() => {});
  }, []);
  useEffect(() => {
    refresh();
    const id = setInterval(refresh, 60_000);
    const onVis = () => document.visibilityState === "visible" && refresh();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [refresh]);
  return <NotificationsContext.Provider value={{ unread, setUnread, refresh }}>{children}</NotificationsContext.Provider>;
}

export const useNotifications = () => useContext(NotificationsContext);

/** Where a notification leads when tapped. */
export function notificationHref(n: AppNotification): string | null {
  if (!n.reference) return n.category === "security" ? "/profile" : n.category === "savings" ? "/savings" : null;
  return n.reference.includes("-TRF-") ? `/transfers/${n.reference}` : `/operations/${n.reference}`;
}

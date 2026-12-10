"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { api, setUnauthorizedHandler, tokenStore } from "./api";
import type { User } from "./types";
import { useI18n } from "@/i18n/I18nProvider";

interface AuthValue {
  user: User | null;
  ready: boolean;
  signIn: (token: string, user: User) => void;
  signOut: (callApi?: boolean) => Promise<void>;
  refreshUser: () => Promise<void>;
  setUser: (u: User) => void;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const router = useRouter();
  const { locale } = useI18n();

  const refreshUser = useCallback(async () => {
    const res = await api.get<{ data: User }>("/me");
    setUser(res.data);
  }, []);

  useEffect(() => {
    if (!tokenStore.get()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setReady(true);
      return;
    }
    refreshUser()
      .catch(() => tokenStore.clear())
      .finally(() => setReady(true));
  }, [refreshUser]);

  const signOut = useCallback(
    async (callApi = true) => {
      if (callApi && tokenStore.get()) await api.post("/auth/logout").catch(() => undefined);
      tokenStore.clear();
      setUser(null);
      router.replace("/login");
    },
    [router],
  );

  useEffect(() => {
    setUnauthorizedHandler(() => {
      tokenStore.clear();
      setUser(null);
      router.replace("/login?expired=1");
    });
    return () => setUnauthorizedHandler(null);
  }, [router]);

  const signIn = useCallback(
    (token: string, u: User) => {
      tokenStore.set(token);
      setUser(u);
      // Keep the account's language in step with the one chosen in the app.
      if (u.locale && u.locale !== locale) {
        api.patch("/me", { locale }).catch(() => undefined);
      }
    },
    [locale],
  );

  const value = useMemo(() => ({ user, ready, signIn, signOut, refreshUser, setUser }), [user, ready, signIn, signOut, refreshUser]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth outside AuthProvider");
  return ctx;
}

/** Sends a signed-in user from the auth screens to the home page. */
export function useRedirectIfSignedIn(enabled = true) {
  const { user, ready } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (enabled && ready && user) router.replace("/home");
  }, [enabled, ready, user, router]);
}

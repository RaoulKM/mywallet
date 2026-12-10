"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { LogoLoader } from "@/components/brand";
import { useAuth } from "@/lib/auth";
import { BalanceLockProvider } from "@/lib/balanceLock";

export default function AppGroupLayout({ children }: { children: React.ReactNode }) {
  const { user, ready } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (ready && !user) router.replace("/login");
  }, [ready, user, router]);
  if (!ready || !user) return <LogoLoader />;
  return (
    <BalanceLockProvider>
      <AppShell>{children}</AppShell>
    </BalanceLockProvider>
  );
}

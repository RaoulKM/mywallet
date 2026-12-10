"use client";

import { useRouter } from "next/navigation";
import { SavingsForm, savingsPayload } from "@/components/SavingsForm";
import { Card, PageHeader } from "@/components/ui";
import { useI18n } from "@/i18n/I18nProvider";
import { api } from "@/lib/api";
import type { SavingsAccount, SavingsTransaction } from "@/lib/types";

export default function NewSavingsPage() {
  const { t } = useI18n();
  const router = useRouter();
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <PageHeader title={t("savings.form.createTitle")} back="/savings" />
      <Card className="p-5 sm:p-7">
        <SavingsForm
          submitLabel={t("savings.form.create")}
          onSubmit={async (v) => {
            const res = await api.post<{ savings: SavingsAccount; deposit: SavingsTransaction | null }>("/savings", savingsPayload(v, false));
            router.push(res.deposit ? `/operations/${res.deposit.reference}` : `/savings/${res.savings.id}`);
          }}
        />
      </Card>
    </div>
  );
}

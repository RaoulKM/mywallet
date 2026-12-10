"use client";

import { FormArt } from "@/components/Illustrations";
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
    <div className="flex flex-col gap-6">
      <PageHeader title={t("savings.form.createTitle")} back="/savings" />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-6">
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
        <FormArt kind="savings" />
      </div>
    </div>
  );
}

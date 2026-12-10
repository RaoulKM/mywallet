"use client";

import Image from "next/image";
import { useI18n } from "@/i18n/I18nProvider";
import { IconCheck, IconDown, IconLock, IconSafe, IconSend, IconUp } from "./icons";
import { cx } from "./ui";

/** Brand illustration for the sign-in / sign-up panel: a phone card with floating chips. */
export function AuthHero({ className }: { className?: string }) {
  const { t, locale } = useI18n();
  const nf = (n: number) => new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-GB").format(n);
  return (
    <div className={cx("relative mx-auto h-[360px] w-full max-w-[420px] select-none", className)} aria-hidden="true">
      {/* glow rings */}
      <span className="absolute left-1/2 top-1/2 h-[330px] w-[330px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10" />
      <span className="absolute left-1/2 top-1/2 h-[240px] w-[240px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10 bg-white/[.03]" />
      {/* phone */}
      <div className="mw-float absolute left-1/2 top-1/2 flex h-[300px] w-[176px] -translate-x-1/2 -translate-y-1/2 flex-col gap-3 rounded-[30px] border-[6px] border-[#0b3d27] bg-surface p-3 shadow-[0_30px_60px_rgba(0,0,0,.45)]">
        <div className="flex items-center gap-1.5">
          <Image src="/logo-mark.png" alt="" width={640} height={355} style={{ width: 30, height: "auto" }} />
          <span className="text-[11px] font-extrabold text-ink">
            My<span className="text-gold-ink">Wallet</span>
          </span>
        </div>
        <div className="flex flex-col gap-0.5 rounded-2xl bg-forest px-3 py-2.5 text-white">
          <span className="text-[9px] text-mist">{t("art.heroBalance")}</span>
          <span className="num text-[17px] font-extrabold">
            {nf(385000)} <span className="text-[9px] text-gold">XAF</span>
          </span>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {[IconUp, IconDown, IconSend].map((I, i) => (
            <span
              key={i}
              className={cx("flex h-9 items-center justify-center rounded-xl", i === 2 ? "bg-gold-soft text-gold-ink" : "bg-brand-soft text-brand")}
            >
              <I size={15} />
            </span>
          ))}
        </div>
        <div className="flex flex-col gap-1.5 rounded-2xl border border-line p-2.5">
          <span className="flex items-center gap-1 text-[9px] font-bold text-gold-ink">
            <IconLock size={10} /> {t("art.heroPot")}
          </span>
          <span className="h-1.5 overflow-hidden rounded-full bg-gold-soft">
            <span className="block h-full w-3/5 rounded-full bg-gold" />
          </span>
        </div>
        <div className="flex flex-col gap-1.5">
          {[70, 52, 60].map((w, i) => (
            <span key={i} className="flex items-center gap-1.5">
              <span className="h-5 w-5 shrink-0 rounded-lg bg-brand-soft" />
              <span className="h-1.5 rounded-full bg-line" style={{ width: `${w}%` }} />
            </span>
          ))}
        </div>
      </div>
      {/* floating chips */}
      <div className="mw-float-slow absolute -left-2 top-[196px] flex items-center gap-2.5 rounded-2xl bg-surface px-3.5 py-2.5 shadow-[0_16px_34px_rgba(0,0,0,.3)]">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold-soft text-gold-ink">
          <IconSafe size={18} />
        </span>
        <span className="flex flex-col">
          <span className="text-[12px] font-bold text-ink">{t("art.heroPot")}</span>
          <span className="text-[10.5px] text-muted">{t("art.heroPotSub")}</span>
        </span>
      </div>
      <div className="mw-float absolute bottom-8 right-0 flex items-center gap-2.5 rounded-2xl bg-surface px-3.5 py-2.5 shadow-[0_16px_34px_rgba(0,0,0,.3)]">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-white">
          <IconCheck size={18} />
        </span>
        <span className="flex flex-col">
          <span className="text-[12px] font-bold text-ink">{t("art.heroSent")}</span>
          <span className="num text-[10.5px] text-muted">
            {nf(25000)} XAF · {t("art.heroSentSub")}
          </span>
        </span>
      </div>
    </div>
  );
}

type ArtKind = "savings" | "deposit" | "withdraw" | "transfer";
const ART_ICON = { savings: IconSafe, deposit: IconUp, withdraw: IconDown, transfer: IconSend };

/** Side panel shown next to the operation forms on large screens. */
export function FormArt({ kind, className }: { kind: ArtKind; className?: string }) {
  const { t } = useI18n();
  const Icon = ART_ICON[kind];
  return (
    <aside className={cx("wm-dark sticky top-8 hidden flex-col gap-6 overflow-hidden rounded-[28px] p-7 text-white lg:flex", className)}>
      <div className="relative mx-auto flex h-[170px] w-[170px] items-center justify-center" aria-hidden="true">
        <span className="absolute inset-0 rounded-full border border-white/10" />
        <span className="absolute inset-5 rounded-full bg-white/[.05]" />
        <span className="mw-float relative flex h-[92px] w-[92px] items-center justify-center rounded-[28px] bg-surface shadow-[0_20px_40px_rgba(0,0,0,.35)]">
          <Image src="/logo-mark.png" alt="" width={640} height={355} style={{ width: 70, height: "auto" }} />
        </span>
        <span className="mw-float-slow absolute bottom-3 right-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-gold text-forest shadow-lg">
          <Icon size={22} />
        </span>
      </div>
      <h2 className="text-[20px] font-extrabold leading-snug">{t(`art.${kind}.title`)}</h2>
      <ul className="flex flex-col gap-3">
        {(["tip1", "tip2", "tip3"] as const).map((k) => (
          <li key={k} className="flex gap-2.5 text-[14px] text-mist">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold/20 text-gold">
              <IconCheck size={12} />
            </span>
            {t(`art.${kind}.${k}`)}
          </li>
        ))}
      </ul>
    </aside>
  );
}

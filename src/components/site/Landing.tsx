"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import {
  IconCheck,
  IconDevice,
  IconDown,
  IconFile,
  IconLock,
  IconPhone,
  IconRefund,
  IconSafe,
  IconSend,
  IconShield,
  IconUnlock,
  IconUp,
  IconUser,
} from "@/components/icons";
import { cx } from "@/components/ui";
import { site } from "@/i18n/site";
import { BackToTop, container, Reveal, SiteFooter, SiteHeader, useSite } from "./Chrome";
import { LiveDemo } from "./LiveDemo";

type Dict = (typeof site)["fr"];

/* ---------------------------------------------------------------- small pieces */

function Eyebrow({ children, dark }: { children: ReactNode; dark?: boolean }) {
  return (
    <span
      className={cx(
        "inline-flex w-fit items-center gap-2 rounded-full px-3 py-1 text-[12px] font-semibold tracking-[0.08em] uppercase",
        dark ? "bg-white/8 text-gold ring-1 ring-white/12" : "bg-brand-soft text-brand",
      )}
    >
      <span className={cx("h-1.5 w-1.5 rounded-full", dark ? "bg-gold" : "bg-brand")} />
      {children}
    </span>
  );
}

function Heading({ eyebrow, title, text, dark, center }: { eyebrow: string; title: string; text?: string; dark?: boolean; center?: boolean }) {
  return (
    <Reveal className={cx("flex max-w-[680px] flex-col gap-4", center && "mx-auto items-center text-center")}>
      <Eyebrow dark={dark}>{eyebrow}</Eyebrow>
      <h2 className={cx("text-[32px] leading-[1.08] font-extrabold sm:text-[44px]", dark ? "text-white" : "text-forest")}>{title}</h2>
      {text && <p className={cx("text-[16.5px] leading-relaxed sm:text-[17.5px]", dark ? "text-mist" : "text-muted")}>{text}</p>}
    </Reveal>
  );
}

function PrimaryCta({ href, children, light }: { href: string; children: ReactNode; light?: boolean }) {
  return (
    <Link
      href={href}
      className={cx(
        "mw-press group inline-flex h-[54px] items-center gap-2.5 rounded-full pr-2 pl-6 text-[15.5px] font-bold",
        light ? "bg-forest text-white hover:bg-brand" : "bg-gold text-forest shadow-[0_12px_32px_rgba(233,181,38,.35)] hover:bg-[#f0c13d]",
      )}
    >
      {children}
      <span
        className={cx(
          "flex h-10 w-10 items-center justify-center rounded-full transition-transform duration-300 group-hover:translate-x-0.5",
          light ? "bg-white/15" : "bg-forest text-gold",
        )}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </span>
    </Link>
  );
}

function GhostCta({ href, children, dark }: { href: string; children: ReactNode; dark?: boolean }) {
  return (
    <Link
      href={href}
      className={cx(
        "mw-press inline-flex h-[54px] items-center rounded-full px-6 text-[15.5px] font-bold",
        dark ? "text-white ring-1 ring-white/25 hover:bg-white/8" : "text-forest ring-1 ring-forest/25 hover:bg-forest/5",
      )}
    >
      {children}
    </Link>
  );
}

function PlayLogo() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 3.5v17l9-8.5z" fill="#34A853" />
      <path d="M4 3.5l12.2 6.9L13 12z" fill="#4285F4" />
      <path d="M4 20.5l12.2-6.9L13 12z" fill="#EA4335" />
      <path d="M16.2 10.4L20 12.5l-3.8 2.1L13 12z" fill="#FBBC04" />
    </svg>
  );
}
function AppleLogo() {
  return (
    <svg width="18" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.4 12.6c0-2.5 2-3.7 2.1-3.8-1.2-1.7-3-1.9-3.6-2-1.5-.2-3 .9-3.7.9-.8 0-2-.9-3.2-.9-1.7 0-3.2 1-4 2.4-1.7 3-.4 7.4 1.2 9.8.8 1.2 1.8 2.5 3 2.4 1.2 0 1.7-.8 3.1-.8 1.5 0 1.9.8 3.2.8 1.3 0 2.2-1.2 3-2.4.9-1.4 1.3-2.7 1.3-2.8 0 0-2.5-1-2.4-3.6zM14 5.2c.7-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.5-.6.7-1.2 1.8-1 2.9 1 .1 2.1-.6 2.8-1.4z" />
    </svg>
  );
}

function StoreBadges({ d }: { d: Dict }) {
  const cls = "inline-flex h-12 cursor-not-allowed items-center gap-2.5 rounded-2xl bg-white/6 px-4 text-left text-white ring-1 ring-white/15";
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {[
        [<PlayLogo key="p" />, d.store.play],
        [<AppleLogo key="a" />, d.store.appStore],
      ].map(([logo, name]) => (
        <span key={name as string} className={cls} aria-disabled="true" title={d.store.soon}>
          {logo}
          <span className="flex flex-col leading-tight">
            <span className="text-[10px] tracking-wide uppercase opacity-70">{d.store.getOn}</span>
            <span className="text-[14px] font-bold">{name}</span>
          </span>
        </span>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------- hero phone */

function PhoneMock({ d, nf }: { d: Dict; nf: Intl.NumberFormat }) {
  const p = d.ui.phone;
  return (
    <div className="relative mx-auto w-[270px] sm:w-[300px]" aria-hidden="true">
      {/* glow */}
      <div className="absolute -inset-10 rounded-full bg-[radial-gradient(circle,rgba(233,181,38,.35),transparent_65%)] blur-2xl" />
      <div className="mw-float-slow relative rounded-[46px] bg-[#0b1511] p-2.5 shadow-[0_40px_90px_rgba(0,0,0,.55)] ring-1 ring-white/15">
        <div className="relative overflow-hidden rounded-[38px] bg-[#F4F7F5]">
          <div className="absolute top-2.5 left-1/2 z-10 h-6 w-24 -translate-x-1/2 rounded-full bg-[#0b1511]" />
          {/* top band */}
          <div className="wm-dark px-4 pt-12 pb-5 text-white">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-mist">{p.hello}</span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gold text-[10px] font-bold text-forest">AN</span>
            </div>
            <span className="mt-3 block text-[10.5px] text-mist">{p.total}</span>
            <span className="num block text-[28px] leading-tight font-extrabold">
              {nf.format(385000)} <span className="text-[12px] text-gold">XAF</span>
            </span>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {[IconUp, IconDown, IconSend].map((I, i) => (
                <span key={i} className={cx("flex h-9 items-center justify-center rounded-xl", i === 2 ? "bg-gold text-forest" : "bg-white/12 text-white")}>
                  <I size={16} />
                </span>
              ))}
            </div>
          </div>
          {/* pots */}
          <div className="flex flex-col gap-2 p-3">
            {[
              [p.pot1, p.locked, 68, 102000, true],
              [p.pot2, p.free, 40, 48500, false],
            ].map(([name, kind, pct, amt, locked]) => (
              <div key={name as string} className="rounded-2xl bg-white p-3 shadow-[0_2px_8px_rgba(6,47,30,.06)]">
                <div className="flex items-center justify-between">
                  <span className={cx("flex items-center gap-1 text-[9.5px] font-bold", locked ? "text-gold-ink" : "text-brand")}>
                    {locked ? <IconLock size={10} /> : <IconUnlock size={10} />}
                    {kind as string}
                  </span>
                  <span className="num text-[12px] font-bold text-ink">{nf.format(amt as number)}</span>
                </div>
                <span className="mt-0.5 block text-[12px] font-semibold text-ink">{name as string}</span>
                <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-field">
                  <span className={cx("block h-full rounded-full", locked ? "bg-gold" : "bg-brand")} style={{ width: `${pct}%` }} />
                </span>
              </div>
            ))}
            <span className="mt-1 px-1 text-[10px] font-bold tracking-wide text-muted uppercase">{p.recent}</span>
            {[
              [p.tr, "-25 000", "bg-gold-soft text-gold-ink", IconSend],
              [p.dep, "+10 000", "bg-brand-soft text-brand", IconDown],
            ].map(([label, amt, cls, I]) => {
              const Icon = I as typeof IconSend;
              return (
                <div key={label as string} className="flex items-center gap-2.5 rounded-xl bg-white px-3 py-2">
                  <span className={cx("flex h-7 w-7 items-center justify-center rounded-lg", cls as string)}>
                    <Icon size={13} />
                  </span>
                  <span className="flex-1 text-[11px] font-semibold text-ink">{label as string}</span>
                  <span className="num text-[11px] font-bold text-ink">{amt as string}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* floating cards */}
      <div className="mw-float absolute top-[38%] -left-16 hidden items-center gap-2.5 rounded-2xl bg-white/95 p-3 pr-4 shadow-[0_18px_40px_rgba(0,0,0,.25)] backdrop-blur sm:flex">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-white">
          <IconCheck size={18} />
        </span>
        <span className="flex flex-col leading-tight">
          <span className="text-[12.5px] font-bold text-ink">{p.sent}</span>
          <span className="num text-[11px] text-muted">25 000 XAF · {p.to}</span>
        </span>
      </div>
      <div className="mw-float-slow absolute -right-12 bottom-16 hidden items-center gap-3 rounded-2xl bg-forest/95 p-3 pr-4 text-white shadow-[0_18px_40px_rgba(0,0,0,.35)] ring-1 ring-white/10 backdrop-blur sm:flex">
        <span className="relative flex h-11 w-11 items-center justify-center">
          <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90">
            <circle cx="18" cy="18" r="15" fill="none" stroke="rgba(255,255,255,.15)" strokeWidth="4" />
            <circle
              cx="18"
              cy="18"
              r="15"
              fill="none"
              stroke="#E9B526"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="94.2"
              strokeDashoffset={94.2 * 0.32}
            />
          </svg>
          <span className="num text-[10px] font-bold">68%</span>
        </span>
        <span className="flex flex-col leading-tight">
          <span className="text-[11px] text-mist">{p.goal}</span>
          <span className="text-[12.5px] font-bold">{p.pot1}</span>
        </span>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- simulator */

function Simulator({ d, nf }: { d: Dict; nf: Intl.NumberFormat }) {
  const [monthly, setMonthly] = useState(15000);
  const [months, setMonths] = useState(6);
  const total = monthly * months;
  const goal = 150000;
  const pct = Math.min(100, Math.round((total / goal) * 100));
  const fill = ((monthly - 1000) / (100000 - 1000)) * 100;
  return (
    <div className="relative overflow-hidden rounded-[32px] bg-white p-6 shadow-[0_30px_80px_rgba(6,47,30,.12)] ring-1 ring-line sm:p-8">
      <h3 className="text-[22px] font-extrabold text-forest">{d.savings.sim.title}</h3>

      <div className="mt-6 flex flex-col gap-3">
        <div className="flex items-end justify-between gap-3">
          <label htmlFor="sim-amount" className="text-[14px] font-semibold text-muted">
            {d.savings.sim.monthly}
          </label>
          <span className="num shrink-0 text-[20px] font-extrabold whitespace-nowrap text-forest">
            {nf.format(monthly)} <span className="text-[12px] text-muted">XAF</span>
          </span>
        </div>
        <input
          id="sim-amount"
          type="range"
          min={1000}
          max={100000}
          step={1000}
          value={monthly}
          onChange={(e) => setMonthly(Number(e.target.value))}
          className="mw-range"
          style={{ "--fill": `${fill}%` } as React.CSSProperties}
        />
      </div>

      <div className="mt-6 flex flex-col gap-3">
        <span className="text-[14px] font-semibold text-muted">{d.savings.sim.during}</span>
        <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label={d.savings.sim.during}>
          {[3, 6, 9, 12].map((v) => (
            <button
              key={v}
              role="radio"
              aria-checked={months === v}
              onClick={() => setMonths(v)}
              className={cx(
                "mw-press h-11 rounded-xl text-[14px] font-bold transition-colors duration-200",
                months === v ? "bg-forest text-white" : "bg-field text-ink hover:bg-brand-soft",
              )}
            >
              {v} {d.savings.sim.months}
            </button>
          ))}
        </div>
      </div>

      <div className="wm-dark mt-6 flex items-center gap-5 rounded-[24px] p-5 text-white">
        <span className="relative flex h-[84px] w-[84px] shrink-0 items-center justify-center">
          <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90">
            <circle cx="18" cy="18" r="15.5" fill="none" stroke="rgba(255,255,255,.14)" strokeWidth="3.5" />
            <circle
              cx="18"
              cy="18"
              r="15.5"
              fill="none"
              stroke="#E9B526"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray="97.4"
              strokeDashoffset={97.4 * (1 - pct / 100)}
              style={{ transition: "stroke-dashoffset .6s cubic-bezier(.22,1,.36,1)" }}
            />
          </svg>
          <span className="num text-[16px] font-extrabold">{pct}%</span>
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="text-[13px] text-mist">{d.savings.sim.result}</span>
          <span key={total} className="num mw-pop text-[30px] leading-tight font-extrabold sm:text-[34px]" aria-live="polite">
            {nf.format(total)} <span className="text-[14px] text-gold">XAF</span>
          </span>
          <span className="text-[12px] text-mist">
            {pct}% {d.ui.simGoal} · {nf.format(goal)} XAF
          </span>
        </span>
      </div>
      <p className="mt-3 text-[12px] text-muted">{d.savings.sim.note}</p>
    </div>
  );
}

/* ---------------------------------------------------------------- page */

export function Landing() {
  const { d, locale, signedIn, spaceHref, spaceLabel } = useSite();
  const nf = new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-GB");
  const securityIcons = [IconShield, IconUser, IconPhone, IconRefund];
  const statusCls = ["bg-brand-soft text-brand", "bg-gold-soft text-gold-ink", "bg-danger-soft text-danger", "bg-white/10 text-mist", "bg-info-soft text-info"];

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-white">
      <SiteHeader overlay />

      <main>
        {/* =========================== HERO =========================== */}
        <section className="relative overflow-hidden bg-forest text-white">
          <div className="mw-hero-bg pointer-events-none absolute inset-0" aria-hidden="true" />
          <div className="mw-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
          <div className={cx(container, "relative grid items-center gap-14 pt-[120px] pb-20 lg:grid-cols-[1.15fr_1fr] lg:pt-[150px] lg:pb-28")}>
            <div className="mw-stagger flex flex-col gap-7">
              <Link
                href={spaceHref}
                className="inline-flex w-fit items-center gap-2 rounded-full bg-white/8 py-1.5 pr-3 pl-1.5 text-[13px] font-medium text-mist ring-1 ring-white/12 transition-colors hover:bg-white/12"
              >
                <span className="rounded-full bg-gold px-2.5 py-0.5 text-[11.5px] font-bold text-forest">MyWallet</span>
                {d.ui.badge}
                <span aria-hidden="true">→</span>
              </Link>
              <h1 className="text-[44px] leading-[1.02] font-extrabold tracking-[-0.035em] sm:text-[60px] lg:text-[72px]">
                {d.hero.title1}
                <br />
                <span className="mw-gold-text">{d.hero.title2}</span>
              </h1>
              <p className="max-w-[540px] text-[17px] leading-relaxed text-mist sm:text-[18px]">{d.hero.text}</p>
              <div className="flex flex-wrap items-center gap-3">
                <PrimaryCta href="/signup">{d.hero.open}</PrimaryCta>
                <GhostCta href={spaceHref} dark>
                  {spaceLabel}
                </GhostCta>
              </div>
              <ul className="flex flex-wrap gap-2">
                {d.hero.perks.map((p) => (
                  <li key={p} className="flex items-center gap-1.5 rounded-full bg-white/6 px-3 py-1.5 text-[13px] text-mist ring-1 ring-white/10">
                    <IconCheck size={14} className="text-gold" />
                    {p}
                  </li>
                ))}
              </ul>
              <a href="#demo" className="mw-link inline-flex w-fit items-center gap-2 text-[14.5px] font-semibold text-gold">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gold text-forest" aria-hidden="true">
                  ▶
                </span>
                {d.demo.tryIt}
              </a>
              <StoreBadges d={d} />
            </div>
            <div className="mw-enter-art relative py-6">
              <PhoneMock d={d} nf={nf} />
            </div>
          </div>

          {/* marquee */}
          <div className="relative border-t border-white/10 bg-black/15 py-4">
            <div className="mw-marquee flex w-max gap-3" aria-hidden="true">
              {[...d.ui.marquee, ...d.ui.marquee].map((m, i) => (
                <span key={i} className="flex items-center gap-3 px-2 text-[14px] font-semibold whitespace-nowrap text-white/75">
                  <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                  {m}
                </span>
              ))}
            </div>
            <p className="sr-only">{d.ui.marquee.join(", ")}</p>
          </div>
        </section>

        {/* =========================== STATS =========================== */}
        <section className="border-b border-line bg-white">
          <dl className={cx(container, "grid grid-cols-2 lg:grid-cols-4")}>
            {d.stats.map(([v, l], i) => (
              <Reveal
                key={v}
                delay={i * 80}
                className={cx(
                  "flex flex-col gap-1.5 py-9 sm:py-11",
                  i % 2 === 1 && "border-l border-line pl-5 sm:pl-8",
                  i >= 2 && "border-t border-line lg:border-t-0",
                  i === 2 && "lg:border-l lg:pl-8",
                  i > 0 && "lg:pl-8",
                )}
              >
                <dt className="num order-1 text-[24px] font-extrabold tracking-tight text-forest sm:text-[34px]">{v}</dt>
                <dd className="order-2 text-[14px] leading-snug text-muted">{l}</dd>
              </Reveal>
            ))}
          </dl>
        </section>

        {/* =========================== BENTO =========================== */}
        <section className="bg-[#F6F8F6] py-20 sm:py-28">
          <div className={cx(container, "flex flex-col gap-12")}>
            <Heading eyebrow={d.features.kicker} title={d.features.title} text={d.features.text} center />
            <div className="grid gap-4 md:grid-cols-6">
              {/* Locked savings: big */}
              <Reveal className="mw-lift wm-dark relative flex flex-col justify-between gap-8 overflow-hidden rounded-[28px] p-7 text-white md:col-span-4 sm:p-9">
                <div className="flex max-w-[380px] flex-col gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold text-forest">
                    <IconLock size={22} />
                  </span>
                  <h3 className="text-[24px] font-extrabold">{d.features.items[1][0]}</h3>
                  <p className="text-[15.5px] leading-relaxed text-mist">{d.features.items[1][1]}</p>
                </div>
                <div className="rounded-[20px] bg-white/8 p-4 ring-1 ring-white/12 backdrop-blur sm:max-w-[420px]">
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="font-semibold">{d.ui.phone.pot1}</span>
                    <span className="num font-bold text-gold">102 000 / 150 000 XAF</span>
                  </div>
                  <span className="mt-3 block h-2 overflow-hidden rounded-full bg-white/12">
                    <span className="mw-bar-grow block h-full w-[68%] rounded-full bg-gradient-to-r from-gold to-[#f6d77a]" />
                  </span>
                  <span className="mt-2 flex items-center gap-1.5 text-[12px] text-mist">
                    <IconLock size={12} /> 15/06/2027
                  </span>
                </div>
              </Reveal>
              {/* Free savings */}
              <Reveal delay={80} className="mw-lift flex flex-col gap-3 rounded-[28px] bg-white p-7 ring-1 ring-line md:col-span-2">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                  <IconUnlock size={22} />
                </span>
                <h3 className="text-[20px] font-extrabold text-forest">{d.features.items[0][0]}</h3>
                <p className="text-[15px] leading-relaxed text-muted">{d.features.items[0][1]}</p>
                <div className="mt-auto flex items-center gap-2 pt-4">
                  <span className="rounded-full bg-brand-soft px-3 py-1 text-[12px] font-bold text-brand">24/7</span>
                  <span className="rounded-full bg-field px-3 py-1 text-[12px] font-bold text-muted">MoMo</span>
                </div>
              </Reveal>
              {/* Transfers */}
              <Reveal delay={60} className="mw-lift flex flex-col gap-3 rounded-[28px] bg-white p-7 ring-1 ring-line md:col-span-2">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold-soft text-gold-ink">
                  <IconSend size={22} />
                </span>
                <h3 className="text-[20px] font-extrabold text-forest">{d.features.items[2][0]}</h3>
                <p className="text-[15px] leading-relaxed text-muted">{d.features.items[2][1]}</p>
                <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
                  {d.transfers.statuses.slice(0, 3).map((s, i) => (
                    <span key={s} className={cx("rounded-full px-2.5 py-1 text-[11.5px] font-bold", statusCls[i])}>
                      {s}
                    </span>
                  ))}
                </div>
              </Reveal>
              {/* Receipts */}
              <Reveal
                delay={120}
                className="mw-lift relative flex flex-col gap-6 overflow-hidden rounded-[28px] bg-white p-7 ring-1 ring-line sm:flex-row sm:items-center md:col-span-4 sm:p-9"
              >
                <div className="flex max-w-[360px] flex-col gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                    <IconFile size={22} />
                  </span>
                  <h3 className="text-[22px] font-extrabold text-forest">{d.features.items[3][0]}</h3>
                  <p className="text-[15px] leading-relaxed text-muted">{d.features.items[3][1]}</p>
                </div>
                <div
                  className="mx-auto w-full max-w-[240px] rotate-2 rounded-[18px] bg-white p-4 shadow-[0_20px_50px_rgba(6,47,30,.16)] ring-1 ring-line transition-transform duration-500 hover:rotate-0"
                  aria-hidden="true"
                >
                  <div className="flex items-center justify-between">
                    <Image src="/logo-mark.png" alt="" width={640} height={355} style={{ width: 34, height: "auto" }} />
                    <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[9.5px] font-bold text-brand">{d.transfers.statuses[0]}</span>
                  </div>
                  <span className="num mt-3 block text-[22px] font-extrabold text-forest">
                    25 000 <span className="text-[11px] text-gold-ink">XAF</span>
                  </span>
                  <span className="num block text-[10px] text-muted">MW-TRF-261210-8KQ2</span>
                  <div className="mt-3 flex flex-col gap-1.5 border-t border-dashed border-line pt-3">
                    {[78, 60, 70].map((w, i) => (
                      <span key={i} className="h-1.5 rounded-full bg-field" style={{ width: `${w}%` }} />
                    ))}
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* =========================== SAVINGS =========================== */}
        <section id="epargne" className="relative overflow-hidden py-20 sm:py-28">
          <div
            className="pointer-events-none absolute -top-40 -right-40 h-[480px] w-[480px] rounded-full bg-[radial-gradient(circle,rgba(233,181,38,.16),transparent_65%)]"
            aria-hidden="true"
          />
          <div className={cx(container, "relative grid gap-12 lg:grid-cols-[1fr_1.05fr] lg:items-center")}>
            <div className="flex flex-col gap-8">
              <Heading eyebrow={d.savings.kicker} title={d.savings.title} text={d.savings.text} />
              <div className="grid gap-3 sm:grid-cols-2">
                {[d.savings.libre, d.savings.bloquee].map(([name, sub, points], i) => (
                  <Reveal key={name as string} delay={i * 100} className="mw-lift flex flex-col gap-3 rounded-[24px] bg-white p-5 ring-1 ring-line">
                    <div className="flex items-center gap-3">
                      <span
                        className={cx(
                          "flex h-10 w-10 items-center justify-center rounded-xl",
                          i === 0 ? "bg-brand-soft text-brand" : "bg-gold-soft text-gold-ink",
                        )}
                      >
                        {i === 0 ? <IconUnlock size={19} /> : <IconLock size={19} />}
                      </span>
                      <span className="flex flex-col leading-tight">
                        <span className="text-[16.5px] font-extrabold text-forest">{name as string}</span>
                        <span className="text-[13px] text-muted">{sub as string}</span>
                      </span>
                    </div>
                    <ul className="flex flex-col gap-1.5">
                      {(points as string[]).map((p) => (
                        <li key={p} className="flex items-start gap-2 text-[14px] text-ink">
                          <IconCheck size={15} className={cx("mt-0.5 shrink-0", i === 0 ? "text-brand" : "text-gold-ink")} />
                          {p}
                        </li>
                      ))}
                    </ul>
                  </Reveal>
                ))}
              </div>
            </div>
            <Reveal delay={120}>
              <Simulator d={d} nf={nf} />
            </Reveal>
          </div>
        </section>

        {/* =========================== TRANSFERS =========================== */}
        <section id="transferts" className="relative overflow-hidden bg-forest py-20 text-white sm:py-28">
          <div className="mw-hero-bg pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
          <div className={cx(container, "relative flex flex-col gap-14")}>
            <Heading eyebrow={d.transfers.kicker} title={d.transfers.title} text={d.transfers.text} dark center />
            <ol className="relative grid gap-5 md:grid-cols-3">
              <div
                className="pointer-events-none absolute top-[34px] right-[16%] left-[16%] hidden h-px bg-gradient-to-r from-gold/0 via-gold/60 to-gold/0 md:block"
                aria-hidden="true"
              />
              {d.transfers.steps.map(([title, text], i) => (
                <Reveal
                  as="li"
                  key={title}
                  delay={i * 140}
                  className="mw-lift-dark relative flex flex-col items-start gap-4 rounded-[26px] bg-white/[.05] p-6 ring-1 ring-white/10 backdrop-blur md:items-center md:text-center"
                >
                  <span className="num relative flex h-[44px] w-[44px] items-center justify-center rounded-full bg-gold text-[17px] font-extrabold text-forest shadow-[0_0_0_8px_rgba(233,181,38,.14)]">
                    {i + 1}
                  </span>
                  <span className="text-[11.5px] font-bold tracking-[0.14em] text-gold uppercase">
                    {d.ui.step} {i + 1}
                  </span>
                  <h3 className="text-[19px] font-extrabold">{title}</h3>
                  <p className="text-[14.5px] leading-relaxed text-mist">{text}</p>
                </Reveal>
              ))}
            </ol>
            <Reveal className="flex flex-wrap justify-center gap-2">
              {d.transfers.statuses.map((s, i) => (
                <span key={s} className={cx("rounded-full px-3.5 py-1.5 text-[12.5px] font-bold", statusCls[i])}>
                  {s}
                </span>
              ))}
            </Reveal>
          </div>
        </section>

        {/* =========================== LIVE DEMO =========================== */}
        <section id="demo" className="relative overflow-hidden py-20 sm:py-28">
          <div className={cx(container, "grid items-center gap-14 lg:grid-cols-[1fr_1fr]")}>
            <Reveal className="flex flex-col gap-7">
              <Heading eyebrow={d.demo.kicker} title={d.demo.title} text={d.demo.text} />
              <ol className="flex flex-col gap-3">
                {d.demo.steps.map((s, i) => (
                  <li key={s} className="flex items-center gap-3.5 rounded-2xl border border-line bg-white p-4">
                    <span className="num flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-forest text-[15px] font-extrabold text-gold">{i + 1}</span>
                    <span className="text-[15px] font-semibold text-ink">{s}</span>
                  </li>
                ))}
              </ol>
              <p className="flex items-center gap-2 text-[13.5px] text-muted">
                <IconShield size={16} className="shrink-0 text-brand" />
                {d.demo.badge}
              </p>
            </Reveal>
            <Reveal>
              <LiveDemo d={d} nf={nf} />
            </Reveal>
          </div>
        </section>

        {/* =========================== HOW + WEB =========================== */}
        <section id="espace-web" className="py-20 sm:py-28">
          <div className={cx(container, "flex flex-col gap-16")}>
            <div className="flex flex-col gap-10">
              <Heading eyebrow={d.how.kicker} title={d.how.title} center />
              <ol className="grid gap-4 md:grid-cols-3">
                {d.how.steps.map(([title, text], i) => (
                  <Reveal as="li" key={title} delay={i * 100} className="mw-lift relative flex flex-col gap-3 overflow-hidden rounded-[26px] bg-[#F6F8F6] p-7">
                    <span className="num pointer-events-none absolute -top-4 -right-1 text-[110px] leading-none font-extrabold text-forest/[.05]">{i + 1}</span>
                    <span className="num flex h-10 w-10 items-center justify-center rounded-xl bg-forest text-[15px] font-extrabold text-gold">0{i + 1}</span>
                    <h3 className="text-[19px] font-extrabold text-forest">{title}</h3>
                    <p className="text-[15px] leading-relaxed text-muted">{text}</p>
                  </Reveal>
                ))}
              </ol>
            </div>

            <Reveal className="relative grid gap-10 overflow-hidden rounded-[36px] bg-forest p-7 text-white sm:p-12 lg:grid-cols-[1fr_1.1fr] lg:items-center">
              <div className="mw-hero-bg pointer-events-none absolute inset-0" aria-hidden="true" />
              <div className="relative flex flex-col gap-6">
                <Eyebrow dark>{d.web.kicker}</Eyebrow>
                <h2 className="text-[30px] leading-[1.1] font-extrabold sm:text-[40px]">{d.web.title}</h2>
                <p className="text-[16px] leading-relaxed text-mist">{d.web.text}</p>
                <ul className="flex flex-col gap-2.5">
                  {d.web.points.map((p) => (
                    <li key={p} className="flex items-start gap-2.5 text-[15px]">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold text-forest">
                        <IconCheck size={12} />
                      </span>
                      {p}
                    </li>
                  ))}
                </ul>
                <div>
                  <PrimaryCta href={spaceHref}>
                    <IconDevice size={18} />
                    {signedIn ? d.nav.mySpace : d.web.cta}
                  </PrimaryCta>
                </div>
              </div>
              {/* browser mock */}
              <div className="mw-float relative rounded-[22px] bg-white/8 p-2.5 shadow-[0_30px_70px_rgba(0,0,0,.35)] ring-1 ring-white/15" aria-hidden="true">
                <div className="mb-2.5 flex items-center gap-1.5 px-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                  <span className="ml-3 h-5 flex-1 rounded-md bg-white/10" />
                </div>
                <div className="grid grid-cols-1 gap-3 rounded-2xl bg-[#F4F7F5] p-3 text-ink sm:grid-cols-[110px_1fr]">
                  <div className="hidden flex-col gap-2 rounded-xl bg-forest p-3 sm:flex">
                    <span className="h-2 w-14 rounded-full bg-gold" />
                    {[0, 1, 2, 3].map((i) => (
                      <span key={i} className="h-2 rounded-full bg-white/20" />
                    ))}
                  </div>
                  <div className="flex flex-col gap-2.5">
                    <div className="flex items-center justify-between rounded-xl bg-forest px-4 py-3.5 text-white">
                      <span className="flex flex-col">
                        <span className="text-[10px] text-mist">{d.ui.phone.total}</span>
                        <span className="num text-[18px] font-extrabold tracking-[0.2em]">• • • • •</span>
                      </span>
                      <span className="flex items-center gap-1 rounded-lg bg-white/15 px-2 py-1 text-[10px] font-semibold">
                        <IconLock size={11} /> PIN
                      </span>
                    </div>
                    {[
                      [d.ui.phone.pot1, 68, true],
                      [d.ui.phone.pot2, 40, false],
                    ].map(([n, w, locked]) => (
                      <span key={n as string} className="flex items-center gap-3 rounded-xl bg-white px-3 py-2.5">
                        <span
                          className={cx(
                            "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                            locked ? "bg-gold-soft text-gold-ink" : "bg-brand-soft text-brand",
                          )}
                        >
                          <IconSafe size={15} />
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                          <span className="truncate text-[12px] font-semibold">{n as string}</span>
                          <span className="block h-1.5 overflow-hidden rounded-full bg-field">
                            <span className={cx("block h-full rounded-full", locked ? "bg-gold" : "bg-brand")} style={{ width: `${w}%` }} />
                          </span>
                        </span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* =========================== SECURITY =========================== */}
        <section id="securite" className="bg-[#F6F8F6] py-20 sm:py-28">
          <div className={cx(container, "grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:items-start")}>
            <div className="lg:sticky lg:top-28">
              <Heading eyebrow={d.security.kicker} title={d.security.title} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {d.security.items.map(([title, text], i) => {
                const Icon = securityIcons[i];
                return (
                  <Reveal key={title} delay={i * 80} className="mw-lift flex flex-col gap-3 rounded-[24px] bg-white p-6 ring-1 ring-line">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest text-gold">
                      <Icon size={22} />
                    </span>
                    <h3 className="text-[18px] font-extrabold text-forest">{title}</h3>
                    <p className="text-[14.5px] leading-relaxed text-muted">{text}</p>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* =========================== REVIEWS =========================== */}
        <section id="avis" className="py-20 sm:py-28">
          <div className={cx(container, "flex flex-col gap-10")}>
            <Heading eyebrow={d.reviews.kicker} title={d.reviews.title} center />
            <div className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:px-0 md:grid md:grid-cols-3 md:overflow-visible">
              {d.reviews.items.map(([quote, name, role], i) => (
                <Reveal
                  as="figure"
                  key={i}
                  delay={i * 110}
                  className={cx(
                    "mw-lift flex w-[84%] shrink-0 snap-center flex-col justify-between gap-6 rounded-[26px] p-7 sm:w-[60%] md:w-auto",
                    i === 1 ? "wm-dark text-white" : "bg-white ring-1 ring-line",
                  )}
                >
                  <div className="flex flex-col gap-4">
                    <span className="flex gap-0.5 text-gold" aria-hidden="true">
                      {"★★★★★"}
                    </span>
                    <blockquote className={cx("text-[16.5px] leading-relaxed", i === 1 ? "text-white" : "text-ink")}>“{quote}”</blockquote>
                  </div>
                  <figcaption className="flex items-center gap-3">
                    <span
                      className={cx(
                        "flex h-11 w-11 items-center justify-center rounded-full text-[15px] font-extrabold",
                        i === 1 ? "bg-gold text-forest" : "bg-forest text-gold",
                      )}
                    >
                      {["A", "J", "M"][i]}
                    </span>
                    <span className="flex flex-col">
                      <span className="text-[15px] font-bold">{name}</span>
                      <span className={cx("text-[13px]", i === 1 ? "text-mist" : "text-muted")}>{role}</span>
                    </span>
                  </figcaption>
                </Reveal>
              ))}
            </div>
            <p className="text-center text-[12.5px] text-muted md:hidden">{d.ui.swipe} →</p>
          </div>
        </section>

        {/* =========================== FAQ =========================== */}
        <section id="faq" className="bg-[#F6F8F6] py-20 sm:py-28">
          <div className={cx(container, "grid gap-10 lg:grid-cols-[1fr_1.5fr]")}>
            <Heading eyebrow={d.faq.kicker} title={d.faq.title} />
            <div className="flex flex-col gap-3">
              {d.faq.items.map(([q, a], i) => (
                <Reveal key={q} delay={i * 50}>
                  <details className="mw-faq group rounded-[20px] bg-white px-5 py-4 ring-1 ring-line transition-shadow duration-300 open:shadow-[0_14px_34px_rgba(6,47,30,.08)] sm:px-6 sm:py-5">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[16px] font-bold text-forest">
                      {q}
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-field text-[18px] text-forest transition-[transform,background-color] duration-300 group-open:rotate-45 group-open:bg-gold"
                        aria-hidden="true"
                      >
                        +
                      </span>
                    </summary>
                    <p className="pt-3 pr-10 text-[15px] leading-relaxed text-muted">{a}</p>
                  </details>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* =========================== CTA =========================== */}
        <section className="py-20 sm:py-24">
          <div className={container}>
            <Reveal className="relative overflow-hidden rounded-[36px] bg-forest px-7 py-14 text-center text-white sm:px-14 sm:py-20">
              <div className="mw-hero-bg pointer-events-none absolute inset-0" aria-hidden="true" />
              <div className="mw-grid pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
              <div className="relative mx-auto flex max-w-[640px] flex-col items-center gap-6">
                <Image src="/logo-mark.png" alt="" width={640} height={355} style={{ width: 72, height: "auto" }} className="rounded-2xl bg-white p-2.5" />
                <h2 className="text-[32px] leading-[1.08] font-extrabold sm:text-[48px]">{d.cta.title}</h2>
                <p className="text-[16.5px] text-mist">{d.cta.text}</p>
                <div className="flex flex-wrap justify-center gap-3">
                  <PrimaryCta href="/signup">{d.cta.open}</PrimaryCta>
                  <GhostCta href={spaceHref} dark>
                    {signedIn ? d.nav.mySpace : d.cta.login}
                  </GhostCta>
                </div>
                <span className="text-[13px] text-mist/80">{d.ui.open}</span>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <SiteFooter />
      <BackToTop />
    </div>
  );
}

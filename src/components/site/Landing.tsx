"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type CSSProperties, type ReactNode } from "react";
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
        light ? "bg-forest text-white hover:bg-brand" : "bg-gold text-forest shadow-[0_12px_32px_rgba(184,233,74,.35)] hover:bg-[#c8f06a]",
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

const METAL = "linear-gradient(135deg,#A9B4AE,#56625C 12%,#2A322E 30%,#1A201D 55%,#3D4842 78%,#9AA6A0)";

/** Realistic phone: metallic bezel, side buttons, dynamic island, glare. */
function RealPhone({ children, width, className, style }: { children: ReactNode; width: number; className?: string; style?: CSSProperties }) {
  const h = Math.round(width * 2.06);
  return (
    <div className={cx("absolute", className)} style={{ width, height: h, ...style }}>
      {[
        ["left", 0.2, 0.06],
        ["left", 0.29, 0.1],
        ["left", 0.41, 0.1],
        ["right", 0.31, 0.15],
      ].map(([side, top, len], i) => (
        <span
          key={i}
          className={cx("absolute w-[4px]", side === "left" ? "-left-[3px] rounded-l-sm" : "-right-[3px] rounded-r-sm")}
          style={{ top: h * (top as number), height: h * (len as number), background: "linear-gradient(90deg,#3D4842,#9AA6A0,#3D4842)" }}
        />
      ))}
      <div className="h-full rounded-[50px] p-[3px] shadow-[0_50px_90px_rgba(0,0,0,.55),0_10px_25px_rgba(0,0,0,.35)]" style={{ background: METAL }}>
        <div className="h-full rounded-[47px] bg-[#0A0D0C] p-[9px]">
          <div className="relative h-full overflow-hidden rounded-[39px] bg-[#EEF2EF]">
            <div className="absolute inset-x-0 top-0 z-20 flex h-9 items-center justify-between px-6 text-[10px] font-semibold text-white">
              <span>9:41</span>
              <span className="flex items-center gap-1">
                <span className="flex items-end gap-[1.5px]">
                  {[3, 5, 7, 9].map((b) => (
                    <span key={b} className="w-[2px] rounded-sm bg-white" style={{ height: b }} />
                  ))}
                </span>
                <span className="ml-1 h-[9px] w-[18px] rounded-[3px] border border-white/80 p-[1px]">
                  <span className="block h-full w-3/4 rounded-[1px] bg-white" />
                </span>
              </span>
            </div>
            <span className="absolute top-2.5 left-1/2 z-30 flex h-[22px] w-[84px] -translate-x-1/2 items-center justify-end rounded-full bg-black pr-2.5">
              <span className="h-2 w-2 rounded-full bg-[#1b2a40] ring-1 ring-[#2b3b55]" />
            </span>
            {children}
            <span className="absolute bottom-1.5 left-1/2 z-30 h-1 w-[34%] -translate-x-1/2 rounded-full bg-black/35" />
            <span className="pointer-events-none absolute inset-0 z-40 bg-[linear-gradient(115deg,rgba(255,255,255,.22),rgba(255,255,255,.04)_32%,transparent_45%)]" />
          </div>
        </div>
      </div>
    </div>
  );
}

function ScreenHome({ d, nf }: { d: Dict; nf: Intl.NumberFormat }) {
  const p = d.ui.phone;
  return (
    <div className="flex h-full flex-col">
      <div className="relative overflow-hidden rounded-b-[26px] bg-[linear-gradient(160deg,#0B4A2F,#2F7D55)] px-4 pt-11 pb-4 text-white">
        <span className="absolute -right-10 -bottom-12 h-36 w-36 rounded-full bg-white/8" />
        <div className="relative flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white">
            <Image src="/logo-mark.png" alt="" width={640} height={355} style={{ width: 20, height: "auto" }} />
          </span>
          <span className="flex-1 text-[10px] leading-tight text-white/75">
            Bonjour,
            <span className="block text-[12px] font-semibold text-white">{p.hello.replace(/^[^,]*,\s*/, "")}</span>
          </span>
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#B8E94A] text-[9px] font-bold text-[#0B4A2F]">AN</span>
        </div>
        <span className="relative mt-3 block text-[9.5px] text-white/70">{p.total}</span>
        <span className="num relative block text-[24px] leading-tight font-semibold">
          {nf.format(385000)} <span className="text-[10px] text-[#B8E94A]">XAF</span>
        </span>
        <div className="relative mt-3 grid grid-cols-4 gap-1.5 rounded-2xl bg-white/10 p-2 ring-1 ring-white/15">
          {[IconUp, IconSend, IconDown, IconFile].map((I, i) => (
            <span key={i} className={cx("flex h-8 items-center justify-center rounded-xl", i === 0 ? "bg-[#B8E94A] text-[#0B4A2F]" : "bg-white/14 text-white")}>
              <I size={13} />
            </span>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-2 p-3">
        <span className="px-1 text-[10px] font-semibold text-[#0B4A2F]">Mes épargnes</span>
        <div className="rounded-2xl bg-[#0B4A2F] p-3 text-white">
          <span className="flex items-center gap-1 text-[9px] text-white/70">
            <IconLock size={9} /> {p.locked}
          </span>
          <span className="mt-0.5 block text-[11px] font-semibold">{p.pot1}</span>
          <span className="num mt-1 block text-[14px] font-semibold">{nf.format(120000)} <span className="text-[8px] text-white/60">FCFA</span></span>
          <span className="mt-2 block h-1 overflow-hidden rounded-full bg-white/15">
            <span className="block h-full w-[60%] rounded-full bg-[#B8E94A]" />
          </span>
        </div>
        {[
          [p.tr, "-25 000", "bg-[#EEF8D6] text-[#4A6B12]", IconSend],
          [p.dep, "+10 000", "bg-[#E3F0E8] text-[#2F7D55]", IconDown],
        ].map(([label, amt, cls, I]) => {
          const Icon = I as typeof IconSend;
          return (
            <div key={label as string} className="flex items-center gap-2 rounded-xl bg-white px-2.5 py-2">
              <span className={cx("flex h-6 w-6 items-center justify-center rounded-lg", cls as string)}>
                <Icon size={11} />
              </span>
              <span className="flex-1 text-[10px] font-semibold text-[#14231B]">{label as string}</span>
              <span className="num text-[10px] font-semibold text-[#14231B]">{amt as string}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ScreenSavings({ d, nf }: { d: Dict; nf: Intl.NumberFormat }) {
  const p = d.ui.phone;
  return (
    <div className="flex h-full flex-col">
      <div className="bg-[linear-gradient(160deg,#0B4A2F,#2F7D55)] px-4 pt-11 pb-4 text-white">
        <span className="block text-[14px] font-semibold">Mes épargnes</span>
        <span className="mt-2 block text-[9px] text-white/70">{p.total}</span>
        <span className="num block text-[20px] font-semibold">{nf.format(168500)} <span className="text-[9px] text-[#B8E94A]">XAF</span></span>
      </div>
      <div className="flex flex-col gap-2 p-3">
        {[
          [p.pot1, p.locked, 60, 120000, true],
          [p.pot2, p.free, 40, 48500, false],
        ].map(([name, kind, pct, amt, locked]) => (
          <div key={name as string} className="rounded-2xl bg-white p-2.5">
            <div className="flex items-center gap-2">
              <span className={cx("flex h-7 w-7 items-center justify-center rounded-lg", locked ? "bg-[#EEF8D6] text-[#4A6B12]" : "bg-[#E3F0E8] text-[#2F7D55]")}>
                <IconSafe size={13} />
              </span>
              <span className="flex-1 text-[10px] font-semibold text-[#14231B]">{name as string}</span>
              <span className="num text-[10px] font-semibold text-[#14231B]">{nf.format(amt as number)}</span>
            </div>
            <span className="mt-1.5 flex items-center justify-between text-[8.5px] text-[#5E6B64]">
              {kind as string}
              <span>{pct as number} %</span>
            </span>
            <span className="mt-1 block h-1 overflow-hidden rounded-full bg-[#EEF2EF]">
              <span className={cx("block h-full rounded-full", locked ? "bg-[#B8E94A]" : "bg-[#2F7D55]")} style={{ width: `${pct}%` }} />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Sparkle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cx("pointer-events-none absolute h-5 w-5 text-[#C3F04E]", className)} aria-hidden="true">
      <path fill="currentColor" d="M12 0c.6 6.5 5.5 11.4 12 12-6.5.6-11.4 5.5-12 12-.6-6.5-5.5-11.4-12-12C6.5 11.4 11.4 6.5 12 0Z" />
    </svg>
  );
}

/** Hero artwork: lime sphere, two tilted realistic phones and glass cards. */
function HeroPhones({ d, nf }: { d: Dict; nf: Intl.NumberFormat }) {
  const p = d.ui.phone;
  return (
    <div className="relative mx-auto h-[520px] w-full max-w-[520px] sm:h-[580px]" aria-hidden="true" style={{ perspective: "1400px" }}>
      <div
        className="absolute top-[14%] right-[2%] h-[300px] w-[300px] rounded-full opacity-75 sm:h-[360px] sm:w-[360px]"
        style={{ background: "radial-gradient(circle at 35% 35%, #D6F77A, #7FC23A 60%, #2F7D55)", filter: "blur(.5px)" }}
      />
            <RealPhone width={236} className="top-[11%] right-0 hidden sm:block" style={{ transform: "rotate(9deg)" }}>
        <ScreenSavings d={d} nf={nf} />
      </RealPhone>
      <RealPhone width={258} className="mw-float-slow top-0 left-1/2 -translate-x-1/2 sm:left-[24%] sm:translate-x-0" style={{ transform: "rotateY(-12deg)" }}>
        <ScreenHome d={d} nf={nf} />
      </RealPhone>

      <div className="mw-float absolute bottom-[13%] -left-2 z-10 w-[230px] -rotate-6 rounded-2xl bg-white/10 p-4 text-white shadow-[0_20px_50px_rgba(0,0,0,.35)] ring-1 ring-white/20 backdrop-blur-xl sm:-left-10">
        <span className="flex items-center gap-1.5 text-[11.5px] text-white/75">
          <IconLock size={12} className="text-[#C3F04E]" /> Épargne {p.locked.toLowerCase()}
        </span>
        <span className="mt-1.5 block text-[14px] font-semibold">{p.pot1}</span>
        <span className="num mt-1 block text-[22px] font-semibold">
          {nf.format(120000)} <span className="text-[10px] text-white/70">FCFA</span>
        </span>
        <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-white/15">
          <span className="block h-full w-[60%] rounded-full bg-[#C3F04E]" />
        </span>
        <span className="mt-2 block text-[10.5px] text-white/65">60 % de l&apos;objectif · 31 août 2027</span>
      </div>
      <div className="mw-float-slow absolute right-0 bottom-[6%] z-10 flex items-center gap-3 rounded-2xl bg-white/10 p-3.5 pr-5 text-white shadow-[0_20px_50px_rgba(0,0,0,.35)] ring-1 ring-white/20 backdrop-blur-xl sm:-right-6">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C3F04E] text-[#082A1B]">
          <IconCheck size={18} />
        </span>
        <span className="flex flex-col leading-tight">
          <span className="text-[13px] font-semibold">{p.sent}</span>
          <span className="num text-[11px] text-white/70">25 000 FCFA · {p.to}</span>
        </span>
      </div>
      <Sparkle className="top-[4%] left-[6%]" />
      <Sparkle className="right-[-4%] bottom-[30%] h-4 w-4" />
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
              stroke="#B8E94A"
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
  const { d, locale, signedIn, spaceHref } = useSite();
  const nf = new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-GB");
  const securityIcons = [IconShield, IconUser, IconPhone, IconRefund];
  const statusCls = ["bg-brand-soft text-brand", "bg-gold-soft text-gold-ink", "bg-danger-soft text-danger", "bg-white/10 text-mist", "bg-info-soft text-info"];

  return (
    <div className="mw-site flex min-h-dvh flex-col overflow-x-clip bg-white">
      <SiteHeader overlay />

      <main>
        {/* =========================== HERO =========================== */}
        <section className="relative overflow-hidden bg-[#082A1B] text-white">
          <div
            className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-90"
            style={{ backgroundImage: "url(/site/hero-rays.jpg)" }}
            aria-hidden="true"
          />
          <div className="mw-hero-bg pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
          <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 750 C 300 640, 520 700, 660 710 S 900 520, 1000 420 S 1250 260, 1440 300" fill="none" stroke="#7FC23A" strokeOpacity=".45" strokeWidth="1.5" />
          </svg>
          <div className={cx(container, "relative grid items-center gap-12 pt-[120px] pb-10 lg:grid-cols-[1.25fr_1fr] lg:pt-[140px]")}>
            <div className="mw-stagger relative flex flex-col gap-6">
              <Sparkle className="-bottom-6 -left-8 h-4 w-4" />
              <span className="w-fit rounded-full bg-[#C3F04E]/15 px-3.5 py-1.5 text-[12px] font-semibold tracking-[0.06em] text-[#C3F04E] uppercase ring-1 ring-[#C3F04E]/30">
                {d.hero.kicker}
              </span>
              <h1 className="text-[40px] leading-[1.08] font-semibold tracking-[-0.03em] sm:text-[50px] lg:text-[54px] xl:text-[58px]">
                <span className="lg:whitespace-nowrap">{d.hero.title1}</span>
                <br />
                {(() => {
                  const [first, ...rest] = d.hero.title2.split(" ");
                  return (
                    <>
                      <span className="relative mr-[0.12em] inline-block text-[#C3F04E]">
                        {first}
                        <svg className="pointer-events-none absolute -inset-x-[8%] -inset-y-[18%] h-[136%] w-[116%]" viewBox="0 0 200 80" preserveAspectRatio="none" aria-hidden="true">
                          <ellipse cx="100" cy="42" rx="96" ry="34" fill="none" stroke="#C3F04E" strokeWidth="2.5" transform="rotate(-3 100 42)" />
                        </svg>
                      </span>{" "}
                      {rest.join(" ")}
                    </>
                  );
                })()}
              </h1>
              <p className="max-w-[520px] text-[17px] leading-relaxed text-white/75">{d.hero.text}</p>
              <StoreBadges d={d} />
              <ul className="flex flex-wrap gap-x-5 gap-y-2">
                {d.hero.perks.map((p) => (
                  <li key={p} className="flex items-center gap-1.5 text-[13.5px] text-white/80">
                    <IconCheck size={15} className="text-[#C3F04E]" />
                    {p}
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-[14px] font-semibold">
                <Link href="/signup" className="mw-link inline-flex items-center gap-1.5 text-[#C3F04E]">
                  {d.hero.open} <span aria-hidden="true">→</span>
                </Link>
                <a href="#demo" className="mw-link inline-flex items-center gap-2 text-white/80">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-[10px] ring-1 ring-white/20" aria-hidden="true">
                    ▶
                  </span>
                  {d.demo.tryIt}
                </a>
              </div>
            </div>
            <div className="mw-enter-art relative">
              <HeroPhones d={d} nf={nf} />
            </div>
          </div>

          {/* stats strip (glass) */}
          <div className={cx(container, "relative pb-16")}>
            <dl className="grid grid-cols-2 rounded-[24px] bg-white/6 ring-1 ring-white/15 backdrop-blur-md lg:grid-cols-4">
              {d.stats.map(([v, l], i) => (
                <div
                  key={v}
                  className={cx(
                    "flex flex-col items-center gap-1 px-4 py-6 text-center",
                    i % 2 === 1 && "border-l border-white/10",
                    i >= 2 && "border-t border-white/10 lg:border-t-0",
                    i === 2 && "lg:border-l",
                  )}
                >
                  <dt className="num order-1 text-[26px] font-semibold tracking-tight sm:text-[28px]">{v}</dt>
                  <dd className="order-2 text-[13px] text-white/70">{l}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* =========================== TWO NEEDS (v2 mockup) =========================== */}
        <section className="bg-white py-20 sm:py-28">
          <div className={cx(container, "flex flex-col gap-12")}>
            <Heading eyebrow={d.features.kicker} title={d.features.title} text={d.features.text} center />
            <div className="grid gap-5 md:grid-cols-2">
              {d.features.cards.map(([title, text, href], i) => (
                <Reveal
                  key={title}
                  delay={i * 90}
                  className="mw-lift relative h-[520px] overflow-hidden rounded-[30px] bg-[linear-gradient(165deg,#0F5A39,#082A1B_70%)] text-white sm:h-[560px]"
                >
                  <div
                    className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-60"
                    style={{ backgroundImage: "url(/site/hero-rays.jpg)" }}
                    aria-hidden="true"
                  />
                  <div className="relative flex flex-col items-center gap-3 px-8 pt-10 text-center">
                    <h3 className="text-[24px] font-semibold">{title}</h3>
                    <p className="max-w-[380px] text-[15px] leading-relaxed text-white/75">{text}</p>
                    <a
                      href={href}
                      className="mw-press mt-2 inline-flex h-10 items-center gap-1.5 rounded-full bg-[#C3F04E] px-4 text-[13.5px] font-semibold text-[#082A1B] hover:bg-[#d2f57a]"
                    >
                      {d.features.more} <span aria-hidden="true">→</span>
                    </a>
                  </div>
                  <div aria-hidden="true">
                    <RealPhone width={250} className="top-[250px] left-1/2 -translate-x-1/2 sm:top-[260px]">
                      {i === 0 ? <ScreenSavings d={d} nf={nf} /> : <ScreenHome d={d} nf={nf} />}
                    </RealPhone>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* =========================== SAVINGS =========================== */}
        <section id="epargne" className="relative overflow-hidden py-20 sm:py-28">
          <div
            className="pointer-events-none absolute -top-40 -right-40 h-[480px] w-[480px] rounded-full bg-[radial-gradient(circle,rgba(184,233,74,.16),transparent_65%)]"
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
                  <span className="num relative flex h-[44px] w-[44px] items-center justify-center rounded-full bg-gold text-[17px] font-extrabold text-forest shadow-[0_0_0_8px_rgba(184,233,74,.14)]">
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
                  <Reveal as="li" key={title} delay={i * 100} className="mw-lift relative flex flex-col gap-3 overflow-hidden rounded-[26px] bg-[#F3F6F3] p-7">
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
        <section id="securite" className="bg-[#F3F6F3] py-20 sm:py-24">
          <div className={cx(container, "flex flex-col gap-12")}>
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <Heading eyebrow={d.security.kicker} title={d.security.title} text={d.security.text} />
              <Link
                href="/signup"
                className="mw-press inline-flex h-11 w-fit shrink-0 items-center gap-2 rounded-full bg-[#C3F04E] px-5 text-[14px] font-semibold text-[#082A1B] hover:bg-[#d2f57a]"
              >
                {d.hero.open} <span aria-hidden="true">→</span>
              </Link>
            </div>
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {d.security.items.map(([title, text], i) => {
                const Icon = securityIcons[i];
                return (
                  <Reveal key={title} delay={i * 80} className="flex flex-col gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#C3F04E]/30 text-[#0B4A2F] ring-1 ring-[#C3F04E]">
                      <Icon size={21} />
                    </span>
                    <h3 className="text-[16.5px] font-semibold text-forest">{title}</h3>
                    <p className="text-[14px] leading-relaxed text-muted">{text}</p>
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
        <section id="faq" className="bg-white py-20 sm:py-28">
          <div className={cx(container, "flex flex-col items-center gap-10")}>
            <Heading eyebrow={d.faq.kicker} title={d.faq.title} center />
            <div className="flex w-full max-w-[760px] flex-col gap-3">
              {d.faq.items.map(([q, a], i) => (
                <Reveal key={q} delay={i * 50}>
                  <details className="mw-faq group rounded-[20px] bg-white px-5 py-4 ring-1 ring-line transition-shadow duration-300 open:shadow-[0_14px_34px_rgba(6,47,30,.08)] sm:px-6 sm:py-5">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[16px] font-bold text-forest">
                      {q}
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#C3F04E]/40 text-[18px] text-forest transition-[transform,background-color] duration-300 group-open:rotate-45 group-open:bg-[#C3F04E]"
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
        <section id="telecharger" className="scroll-mt-24 pb-20 sm:pb-24">
          <div className={container}>
            <Reveal className="relative overflow-hidden rounded-[30px] bg-[#082A1B] px-7 py-10 text-white sm:px-12 sm:py-12">
              <div
                className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-70"
                style={{ backgroundImage: "url(/site/hero-rays.jpg)" }}
                aria-hidden="true"
              />
              <Sparkle className="top-6 left-[58%] h-4 w-4" />
              <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex max-w-[560px] flex-col gap-3">
                  <h2 className="text-[28px] leading-[1.12] font-semibold sm:text-[36px]">{d.cta.title}</h2>
                  <p className="text-[15.5px] text-white/75">{d.cta.text}</p>
                  <Link href="/signup" className="mw-link mt-1 inline-flex w-fit items-center gap-1.5 text-[14px] font-semibold text-[#C3F04E]">
                    {d.cta.open} <span aria-hidden="true">→</span>
                  </Link>
                </div>
                <div className="flex flex-col items-start gap-3 lg:items-end">
                  <StoreBadges d={d} />
                  <Link href={spaceHref} className="mw-link inline-flex items-center gap-2 text-[14px] font-semibold text-[#C3F04E]">
                    <IconUser size={16} />
                    {signedIn ? d.nav.mySpace : d.cta.login}
                  </Link>
                </div>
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

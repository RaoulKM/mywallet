"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AuthHero } from "@/components/Illustrations";
import { IconCheck, IconDevice, IconFile, IconLock, IconPhone, IconRefund, IconSafe, IconSend, IconShield, IconUnlock, IconUser } from "@/components/icons";
import { cx } from "@/components/ui";
import { site } from "@/i18n/site";
import { dotPattern, SkylineBackdrop, WavesBackdrop } from "./Art";
import { BackToTop, container, Reveal, SiteFooter, SiteHeader, useSite } from "./Chrome";

function Kicker({ children, dark }: { children: React.ReactNode; dark?: boolean }) {
  return <span className={cx("text-[12px] font-bold uppercase tracking-[0.18em]", dark ? "text-gold" : "text-gold-ink")}>{children}</span>;
}

function SectionHead({ kicker, title, text, dark, center }: { kicker: string; title: string; text?: string; dark?: boolean; center?: boolean }) {
  return (
    <Reveal className={cx("flex max-w-[640px] flex-col gap-3", center && "mx-auto items-center text-center")}>
      <Kicker dark={dark}>{kicker}</Kicker>
      <h2 className={cx("text-[30px] font-bold leading-tight sm:text-[38px]", dark ? "text-white" : "text-forest")}>{title}</h2>
      {text && <p className={cx("text-[16px] leading-relaxed", dark ? "text-mist" : "text-muted")}>{text}</p>}
    </Reveal>
  );
}

function PlayLogo() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 3.5v17l9-8.5z" fill="#34A853" />
      <path d="M4 3.5l12.2 6.9L13 12z" fill="#4285F4" />
      <path d="M4 20.5l12.2-6.9L13 12z" fill="#EA4335" />
      <path d="M16.2 10.4L20 12.5l-3.8 2.1L13 12z" fill="#FBBC04" />
    </svg>
  );
}
function AppleLogo() {
  return (
    <svg width="20" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.4 12.6c0-2.5 2-3.7 2.1-3.8-1.2-1.7-3-1.9-3.6-2-1.5-.2-3 .9-3.7.9-.8 0-2-.9-3.2-.9-1.7 0-3.2 1-4 2.4-1.7 3-.4 7.4 1.2 9.8.8 1.2 1.8 2.5 3 2.4 1.2 0 1.7-.8 3.1-.8 1.5 0 1.9.8 3.2.8 1.3 0 2.2-1.2 3-2.4.9-1.4 1.3-2.7 1.3-2.8 0 0-2.5-1-2.4-3.6zM14 5.2c.7-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.5-.6.7-1.2 1.8-1 2.9 1 .1 2.1-.6 2.8-1.4z" />
    </svg>
  );
}

function StoreBadges({ d, dark }: { d: (typeof site)["fr"]; dark?: boolean }) {
  const cls = cx(
    "inline-flex h-[54px] cursor-not-allowed items-center gap-3 rounded-2xl border px-4 text-left opacity-90",
    dark ? "border-white/20 bg-black/30 text-white" : "border-ink/15 bg-ink text-white",
  );
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-3">
        <span className={cls} aria-disabled="true" title={d.store.soon}>
          <PlayLogo />
          <span className="flex flex-col leading-tight">
            <span className="text-[10px] uppercase tracking-wide opacity-80">{d.store.getOn}</span>
            <span className="text-[16px] font-bold">{d.store.play}</span>
          </span>
        </span>
        <span className={cls} aria-disabled="true" title={d.store.soon}>
          <AppleLogo />
          <span className="flex flex-col leading-tight">
            <span className="text-[10px] uppercase tracking-wide opacity-80">{d.store.getOn}</span>
            <span className="text-[16px] font-bold">{d.store.appStore}</span>
          </span>
        </span>
      </div>
      <span className={cx("text-[12px]", dark ? "text-mist" : "text-muted")}>{d.store.soon}</span>
    </div>
  );
}

function Simulator({ d, locale }: { d: (typeof site)["fr"]; locale: string }) {
  const amounts = [5000, 10000, 25000, 50000];
  const durations = [3, 6, 12];
  const [a, setA] = useState(10000);
  const [m, setM] = useState(6);
  const nf = new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-GB");
  const chip = (on: boolean) =>
    cx("mw-press h-11 rounded-xl px-3.5 text-[14px] font-bold transition-colors duration-200", on ? "bg-forest text-white" : "bg-field text-ink hover:bg-brand-soft");
  return (
    <div className="flex flex-col gap-5 rounded-[26px] border border-line bg-white p-6 shadow-[0_24px_60px_rgba(6,47,30,.10)] sm:p-7">
      <h3 className="text-[22px] font-bold text-forest">{d.savings.sim.title}</h3>
      <div className="flex flex-col gap-2.5">
        <span className="text-[14px] font-semibold text-muted">{d.savings.sim.monthly}</span>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={d.savings.sim.monthly}>
          {amounts.map((v) => (
            <button key={v} role="radio" aria-checked={a === v} onClick={() => setA(v)} className={chip(a === v)}>
              {nf.format(v)} XAF
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-2.5">
        <span className="text-[14px] font-semibold text-muted">{d.savings.sim.during}</span>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={d.savings.sim.during}>
          {durations.map((v) => (
            <button key={v} role="radio" aria-checked={m === v} onClick={() => setM(v)} className={chip(m === v)}>
              {v} {d.savings.sim.months}
            </button>
          ))}
        </div>
      </div>
      <div className="wm-dark flex flex-col gap-1 rounded-2xl p-5 text-white">
        <span className="text-[13px] text-mist">{d.savings.sim.result}</span>
        <span key={a * m} className="num mw-pop text-[34px] font-bold" aria-live="polite">
          {nf.format(a * m)} <span className="text-[16px] text-gold">XAF</span>
        </span>
        <span className="text-[12px] text-mist">{d.savings.sim.note}</span>
      </div>
    </div>
  );
}

export function Landing() {
  const { d, locale, signedIn, spaceHref, spaceLabel } = useSite();

  const featureIcons = [IconUnlock, IconLock, IconSend, IconFile];
  const securityIcons = [IconShield, IconUser, IconPhone, IconRefund];
  const statusCls = ["bg-brand-soft text-brand", "bg-gold-soft text-gold-ink", "bg-danger-soft text-danger", "bg-field text-muted", "bg-info-soft text-info"];

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-white">
      <SiteHeader overlay />

      <main>
        {/* ---------- Hero ---------- */}
        <section className="wm-dark relative overflow-hidden text-white">
          <SkylineBackdrop className="pointer-events-none absolute inset-x-0 bottom-0 h-[60%] w-full opacity-40 sm:opacity-100" />
          <div className={cx(container, "relative grid items-center gap-10 pb-24 pt-[112px] lg:grid-cols-[1.1fr_1fr] lg:pb-32 lg:pt-[140px]")}>
            <div className="mw-stagger flex flex-col gap-6">
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3.5 py-1.5 text-[13px] font-semibold text-mist">
                <span className="h-2 w-2 rounded-full bg-gold" />
                {d.hero.kicker}
              </span>
              <h1 className="text-[40px] font-bold leading-[1.08] sm:text-[54px]">
                {d.hero.title1}
                <br />
                <span className="text-gold">{d.hero.title2}</span>
              </h1>
              <p className="max-w-[540px] text-[17px] leading-relaxed text-mist">{d.hero.text}</p>
              <div className="flex flex-wrap items-center gap-3">
                <Link href="/signup" className="mw-press inline-flex h-[54px] items-center rounded-2xl bg-gold px-6 text-[16px] font-bold text-forest hover:bg-[#f0c13d]">
                  {d.hero.open}
                </Link>
                <Link href={spaceHref} className="mw-press inline-flex h-[54px] items-center rounded-2xl border border-white/25 px-6 text-[16px] font-bold text-white hover:bg-white/10">
                  {spaceLabel}
                </Link>
              </div>
              <ul className="flex flex-wrap gap-x-5 gap-y-2 text-[14px] text-mist">
                {d.hero.perks.map((p) => (
                  <li key={p} className="flex items-center gap-1.5">
                    <IconCheck size={16} className="text-gold" />
                    {p}
                  </li>
                ))}
              </ul>
              <StoreBadges d={d} dark />
            </div>
            <div className="mw-enter-art hidden sm:block">
              <AuthHero className="mw-float-slow h-[420px] max-w-[480px] lg:scale-110" />
            </div>
          </div>
        </section>

        {/* ---------- Stats ---------- */}
        <section className="relative z-10 -mt-12">
          <div className={container}>
            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[24px] border border-line bg-line shadow-[0_24px_60px_rgba(6,47,30,.12)] lg:grid-cols-4">
              {d.stats.map(([v, l], i) => (
                <Reveal key={v} delay={i * 90} className="flex flex-col gap-1 bg-white px-5 py-6">
                  <dt className="num order-1 text-[21px] font-bold text-forest sm:text-[26px]">{v}</dt>
                  <dd className="order-2 text-[14px] text-muted">{l}</dd>
                </Reveal>
              ))}
            </dl>
          </div>
        </section>

        {/* ---------- Features ---------- */}
        <section className="relative overflow-hidden py-20" style={dotPattern}>
          <div className={cx(container, "flex flex-col gap-10")}>
            <SectionHead kicker={d.features.kicker} title={d.features.title} text={d.features.text} center />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {d.features.items.map(([title, text], i) => {
                const Icon = featureIcons[i];
                return (
                  <Reveal as="article" key={title} delay={i * 90} className="mw-lift group relative flex flex-col gap-3 overflow-hidden rounded-[22px] border border-line bg-white p-6">
                    <Image src="/watermark-dark.png" alt="" width={600} height={600} className="pointer-events-none absolute -bottom-10 -right-10 w-32 opacity-[.06]" aria-hidden="true" />
                    <span className={cx("flex h-12 w-12 items-center justify-center rounded-2xl", i === 2 ? "bg-gold-soft text-gold-ink" : "bg-brand-soft text-brand")}>
                      <Icon size={24} />
                    </span>
                    <h3 className="text-[19px] font-bold text-forest">{title}</h3>
                    <p className="text-[15px] leading-relaxed text-muted">{text}</p>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* ---------- Savings ---------- */}
        <section id="epargne" className="relative scroll-mt-20 overflow-hidden bg-[#F6F9F7] py-20">
          <WavesBackdrop className="pointer-events-none absolute inset-x-0 bottom-0 h-64 w-full" />
          <div className={cx(container, "relative grid gap-10 lg:grid-cols-[1.05fr_1fr] lg:items-start")}>
            <div className="flex flex-col gap-8">
              <SectionHead kicker={d.savings.kicker} title={d.savings.title} text={d.savings.text} />
              <div className="grid gap-4 sm:grid-cols-2">
                {[d.savings.libre, d.savings.bloquee].map(([name, sub, points], i) => (
                  <Reveal key={name as string} delay={i * 120} className={cx("mw-lift flex flex-col gap-3 rounded-[22px] p-6", i === 0 ? "border border-line bg-white" : "wm-dark text-white")}>
                    <span className={cx("flex h-11 w-11 items-center justify-center rounded-xl", i === 0 ? "bg-brand-soft text-brand" : "bg-gold text-forest")}>
                      {i === 0 ? <IconUnlock size={22} /> : <IconLock size={22} />}
                    </span>
                    <div>
                      <h3 className={cx("text-[20px] font-bold", i === 0 ? "text-forest" : "text-white")}>{name as string}</h3>
                      <span className={cx("text-[14px]", i === 0 ? "text-muted" : "text-mist")}>{sub as string}</span>
                    </div>
                    <ul className="flex flex-col gap-2">
                      {(points as string[]).map((p) => (
                        <li key={p} className={cx("flex items-start gap-2 text-[14px]", i === 0 ? "text-ink" : "text-white")}>
                          <IconCheck size={16} className={cx("mt-0.5 shrink-0", i === 0 ? "text-brand" : "text-gold")} />
                          {p}
                        </li>
                      ))}
                    </ul>
                  </Reveal>
                ))}
              </div>
            </div>
            <Reveal delay={150}>
              <Simulator d={d} locale={locale} />
            </Reveal>
          </div>
        </section>

        {/* ---------- Transfers ---------- */}
        <section id="transferts" className="scroll-mt-20 py-20">
          <div className={cx(container, "grid gap-12 lg:grid-cols-2 lg:items-center")}>
            <Reveal className="relative order-2 lg:order-1">
              <div className="wm-dark relative overflow-hidden rounded-[28px] p-7 text-white">
                <SkylineBackdrop className="pointer-events-none absolute inset-x-0 bottom-0 h-40 w-full opacity-60" />
                <ol className="relative flex flex-col gap-5">
                  {d.transfers.steps.map(([title, text], i) => (
                    <Reveal as="li" key={title} delay={150 + i * 110} className="flex gap-4">
                      <span className="num flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold text-[18px] font-bold text-forest">{i + 1}</span>
                      <span className="flex flex-col gap-1">
                        <span className="text-[17px] font-bold">{title}</span>
                        <span className="text-[14px] leading-relaxed text-mist">{text}</span>
                      </span>
                    </Reveal>
                  ))}
                </ol>
                <div className="relative mt-7 flex flex-wrap gap-2">
                  {d.transfers.statuses.map((s, i) => (
                    <span key={s} className={cx("rounded-full px-3 py-1 text-[12px] font-bold", statusCls[i])}>
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>
            <div className="order-1 lg:order-2">
              <SectionHead kicker={d.transfers.kicker} title={d.transfers.title} text={d.transfers.text} />
            </div>
          </div>
        </section>

        {/* ---------- How it works ---------- */}
        <section className="relative overflow-hidden bg-[#F6F9F7] py-20" style={dotPattern}>
          <div className={cx(container, "flex flex-col gap-10")}>
            <SectionHead kicker={d.how.kicker} title={d.how.title} center />
            <ol className="grid gap-4 md:grid-cols-3">
              {d.how.steps.map(([title, text], i) => (
                <Reveal as="li" key={title} delay={i * 110} className="mw-lift relative flex flex-col gap-3 rounded-[22px] border border-line bg-white p-6">
                  <span className="num font-display text-[44px] font-bold leading-none text-gold">0{i + 1}</span>
                  <h3 className="text-[19px] font-bold text-forest">{title}</h3>
                  <p className="text-[15px] leading-relaxed text-muted">{text}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------- Web space ---------- */}
        <section id="espace-web" className="scroll-mt-20 py-20">
          <div className={container}>
            <div className="wm-dark relative grid gap-10 overflow-hidden rounded-[32px] p-8 text-white sm:p-12 lg:grid-cols-[1.1fr_1fr] lg:items-center">
              <SkylineBackdrop className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 w-full opacity-70" />
              <div className="relative flex flex-col gap-6">
                <SectionHead kicker={d.web.kicker} title={d.web.title} text={d.web.text} dark />
                <ul className="flex flex-col gap-2.5">
                  {d.web.points.map((p) => (
                    <li key={p} className="flex items-center gap-2.5 text-[15px]">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gold/20 text-gold">
                        <IconCheck size={14} />
                      </span>
                      {p}
                    </li>
                  ))}
                </ul>
                <Link href={spaceHref} className="mw-press inline-flex h-[54px] w-fit items-center gap-2 rounded-2xl bg-gold px-6 text-[16px] font-bold text-forest hover:bg-[#f0c13d]">
                  <IconDevice size={20} />
                  {signedIn ? d.nav.mySpace : d.web.cta}
                </Link>
              </div>
              {/* browser mockup */}
              <Reveal delay={150} className="mw-float relative rounded-[20px] border border-white/15 bg-white/8 p-3 shadow-[0_30px_70px_rgba(0,0,0,.35)]">
                <div className="mb-3 flex items-center gap-1.5 px-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
                  <span className="ml-3 h-5 flex-1 rounded-md bg-white/10" />
                </div>
                <div className="grid grid-cols-[90px_1fr] gap-3 rounded-xl bg-white p-3 text-ink">
                  <div className="flex flex-col gap-2 rounded-lg bg-forest p-2.5">
                    {[0, 1, 2, 3].map((i) => (
                      <span key={i} className={cx("h-2 rounded-full", i === 0 ? "bg-gold" : "bg-white/20")} />
                    ))}
                  </div>
                  <div className="flex flex-col gap-2.5">
                    <div className="flex items-center justify-between rounded-lg bg-forest px-3 py-3 text-white">
                      <span className="flex flex-col">
                        <span className="text-[9px] text-mist">Total</span>
                        <span className="num text-[16px] font-bold tracking-widest">• • • • •</span>
                      </span>
                      <span className="flex items-center gap-1 rounded-md bg-white/15 px-2 py-1 text-[9px]">
                        <IconLock size={10} /> PIN
                      </span>
                    </div>
                    {[78, 54, 66].map((w, i) => (
                      <span key={i} className="flex items-center gap-2 rounded-lg border border-line px-2.5 py-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-brand-soft text-brand">
                          <IconSafe size={13} />
                        </span>
                        <span className="h-1.5 rounded-full bg-line" style={{ width: `${w}%` }} />
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ---------- Security ---------- */}
        <section id="securite" className="scroll-mt-20 pb-20">
          <div className={cx(container, "flex flex-col gap-10")}>
            <SectionHead kicker={d.security.kicker} title={d.security.title} center />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {d.security.items.map(([title, text], i) => {
                const Icon = securityIcons[i];
                return (
                  <Reveal key={title} delay={i * 90} className="mw-lift flex flex-col gap-3 rounded-[22px] border border-line bg-white p-6">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest text-gold">
                      <Icon size={22} />
                    </span>
                    <h3 className="text-[18px] font-bold text-forest">{title}</h3>
                    <p className="text-[14px] leading-relaxed text-muted">{text}</p>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* ---------- Testimonials ---------- */}
        <section id="avis" className="wm-dark relative scroll-mt-20 overflow-hidden py-20 text-white">
          <SkylineBackdrop className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 w-full opacity-50" />
          <div className={cx(container, "relative flex flex-col gap-10")}>
            <SectionHead kicker={d.reviews.kicker} title={d.reviews.title} dark center />
            <div className="grid gap-4 md:grid-cols-3">
              {d.reviews.items.map(([quote, name, role], i) => (
                <Reveal as="figure" key={i} delay={i * 120} className="mw-lift-dark flex flex-col justify-between gap-6 rounded-[22px] border border-white/12 bg-white/[.06] p-6 backdrop-blur">
                  <blockquote className="font-display text-[17px] leading-relaxed">
                    <span className="mr-1 text-[30px] leading-none text-gold">“</span>
                    {quote}
                  </blockquote>
                  <figcaption className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gold text-[15px] font-bold text-forest">
                      {["A", "J", "M"][i]}
                    </span>
                    <span className="flex flex-col">
                      <span className="text-[15px] font-bold">{name}</span>
                      <span className="text-[13px] text-mist">{role}</span>
                    </span>
                  </figcaption>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- FAQ ---------- */}
        <section id="faq" className="scroll-mt-20 py-20">
          <div className={cx(container, "grid gap-10 lg:grid-cols-[1fr_1.4fr]")}>
            <SectionHead kicker={d.faq.kicker} title={d.faq.title} />
            <div className="flex flex-col gap-3">
              {d.faq.items.map(([q, a], i) => (
                <Reveal key={q} delay={i * 60}>
                <details className="mw-faq group rounded-2xl border border-line bg-white px-5 py-4 transition-colors duration-300 open:bg-[#F6F9F7]">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[16px] font-bold text-forest">
                    {q}
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand transition-transform duration-300 group-open:rotate-45" aria-hidden="true">
                      +
                    </span>
                  </summary>
                  <p className="pt-3 text-[15px] leading-relaxed text-muted">{a}</p>
                </details>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- CTA ---------- */}
        <section className="pb-20">
          <div className={container}>
            <Reveal className="relative overflow-hidden rounded-[32px] bg-gold px-8 py-12 text-forest sm:px-12">
              <Image src="/watermark-dark.png" alt="" width={600} height={600} className="pointer-events-none absolute -right-16 -top-10 w-80 opacity-[.12]" aria-hidden="true" />
              <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex max-w-[560px] flex-col gap-2">
                  <h2 className="text-[30px] font-bold leading-tight sm:text-[36px]">{d.cta.title}</h2>
                  <p className="text-[16px] text-forest/80">{d.cta.text}</p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link href="/signup" className="mw-press inline-flex h-[54px] items-center rounded-2xl bg-forest px-6 text-[16px] font-bold text-white hover:bg-brand">
                    {d.cta.open}
                  </Link>
                  <Link href={spaceHref} className="inline-flex h-[54px] items-center rounded-2xl border-2 border-forest px-6 text-[16px] font-bold text-forest hover:bg-forest/10">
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

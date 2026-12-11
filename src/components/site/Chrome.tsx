"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from "react";
import { LangSwitch, Wordmark } from "@/components/brand";
import { IconArrowUp, IconMenu, IconUser, IconX } from "@/components/icons";
import { cx } from "@/components/ui";
import { useI18n } from "@/i18n/I18nProvider";
import { site } from "@/i18n/site";
import { useAuth } from "@/lib/auth";

export const container = "mx-auto w-full max-w-[1180px] px-5 sm:px-8";

/** Fades and lifts its content in when it scrolls into view (once). Respects reduced motion via CSS. */
export function Reveal({
  children,
  delay = 0,
  className,
  as: Tag = "div",
  style,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: ElementType;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref} className={cx("mw-reveal", shown && "is-in", className)} style={{ ...style, "--mw-delay": `${delay}ms` } as CSSProperties}>
      {children}
    </Tag>
  );
}

export function useSite() {
  const { locale } = useI18n();
  const { user, ready } = useAuth();
  const d = site[locale] ?? site.en;
  const signedIn = ready && !!user;
  return { d, locale, signedIn, spaceHref: signedIn ? "/home" : "/login", spaceLabel: signedIn ? d.nav.mySpace : d.nav.login };
}

export function navItems(d: (typeof site)["fr"]): [string, string][] {
  return [
    ["/#epargne", d.nav.savings],
    ["/#transferts", d.nav.transfers],
    ["/#demo", d.nav.demo],
    ["/#espace-web", d.nav.web],
    ["/#securite", d.nav.security],
    ["/#avis", d.nav.reviews],
    ["/#faq", d.nav.faq],
  ];
}

/**
 * Site header. On the home page it starts transparent over the hero and turns solid once the page scrolls;
 * it highlights the section in view and opens a full menu on mobile.
 */
export function SiteHeader({ overlay = false }: { overlay?: boolean }) {
  const { d, spaceHref, spaceLabel } = useSite();
  const [scrolled, setScrolled] = useState(!overlay);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const nav = navItems(d);

  useEffect(() => {
    if (!overlay) return;
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [overlay]);

  useEffect(() => {
    if (!overlay || !("IntersectionObserver" in window)) return;
    const ids = ["epargne", "transferts", "espace-web", "securite", "avis", "faq"];
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(`/#${e.target.id}`);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [overlay]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header className={cx("fixed inset-x-0 top-0 z-50 text-white transition-[padding] duration-300", scrolled || open ? "pt-2.5" : "pt-4")}>
        <div className="mx-auto w-full max-w-[1240px] px-3 sm:px-5">
          <div
            className={cx(
              "flex items-center justify-between gap-4 rounded-[22px] pr-2 pl-3 transition-[background-color,box-shadow,height] duration-300 sm:pl-4",
              scrolled || open
                ? "h-[62px] bg-forest/85 shadow-[0_14px_40px_rgba(3,25,16,.35)] ring-1 ring-white/10 backdrop-blur-xl"
                : "h-[68px] bg-transparent",
            )}
          >
            <Link href="/" className="flex items-center gap-2.5" aria-label="MyWallet" onClick={() => setOpen(false)}>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm">
                <Image src="/logo-mark.png" alt="" width={640} height={355} style={{ width: 32, height: "auto" }} priority />
              </span>
              <Wordmark className="text-[21px]" />
            </Link>
            <nav className="hidden items-center gap-1 text-[14px] font-semibold lg:flex" aria-label="Sections">
              {nav.map(([href, label]) => (
                <a
                  key={href}
                  href={href}
                  className={cx(
                    "relative rounded-full px-3.5 py-2 transition-colors duration-200",
                    active === href ? "bg-white/12 text-white" : "text-mist hover:bg-white/8 hover:text-white",
                  )}
                >
                  {label}
                </a>
              ))}
            </nav>
            <div className="flex items-center gap-2.5">
              <span className="hidden sm:block">
                <LangSwitch dark />
              </span>
              <Link
                href={spaceHref}
                className="mw-press inline-flex h-11 items-center gap-2 rounded-full border border-[#C3F04E]/70 px-4 text-[14px] font-semibold text-[#C3F04E] transition-colors hover:bg-[#C3F04E]/10"
              >
                <IconUser size={18} />
                <span className="hidden min-[400px]:inline">{spaceLabel}</span>
              </Link>
              <Link
                href="/#telecharger"
                className="mw-press hidden h-11 items-center rounded-full bg-[#C3F04E] px-4 text-[14px] font-semibold text-[#082A1B] shadow-[0_8px_20px_rgba(195,240,78,.25)] hover:bg-[#d2f57a] md:inline-flex"
              >
                {d.nav.download}
              </Link>
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                aria-label="Menu"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white transition-colors hover:bg-white/10 lg:hidden"
              >
                {open ? <IconX size={20} /> : <IconMenu size={20} />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      <div
        className={cx(
          "wm-dark fixed inset-x-0 top-0 z-40 flex h-dvh flex-col gap-2 px-5 pt-[96px] pb-8 text-white transition-[opacity,transform] duration-300 lg:hidden",
          open ? "pointer-events-auto translate-y-0 opacity-100" : "pointer-events-none -translate-y-3 opacity-0",
        )}
        aria-hidden={!open}
      >
        {nav.map(([href, label], i) => (
          <a
            key={href}
            href={href}
            tabIndex={open ? 0 : -1}
            onClick={() => setOpen(false)}
            className="font-display border-b border-white/10 py-4 text-[24px] font-bold transition-[opacity,transform] duration-500"
            style={{ transitionDelay: open ? `${80 + i * 45}ms` : "0ms", opacity: open ? 1 : 0, transform: open ? "none" : "translateY(8px)" }}
          >
            {label}
          </a>
        ))}
        <div className="mt-auto flex items-center justify-between gap-3">
          <LangSwitch dark />
          <Link href="/signup" tabIndex={open ? 0 : -1} className="inline-flex h-12 items-center rounded-xl bg-gold px-5 font-bold text-forest">
            {d.hero.open}
          </Link>
        </div>
      </div>
    </>
  );
}

export function SiteFooter() {
  const { d } = useSite();
  const f = d.footer;
  const groups: [string, [string, string][]][] = [
    [
      f.product,
      [
        ["/#epargne", d.features.items[0][0]],
        ["/#epargne", d.features.items[1][0]],
        ["/#transferts", d.nav.transfers],
        ["/#demo", d.nav.demo],
        ["/#espace-web", d.nav.web],
        ["/legal/tarifs", f.links.fees],
      ],
    ],
    [
      f.company,
      [
        ["/legal/mentions-legales", f.links.about],
        ["/legal/reclamations", f.links.contact],
        ["/legal/securite", f.links.security],
      ],
    ],
    [
      f.legal,
      [
        ["/legal/cgu", f.links.terms],
        ["/legal/confidentialite", f.links.privacy],
        ["/legal/cookies", f.links.cookies],
        ["/legal/lbc-ft", f.links.aml],
        ["/legal", f.links.allLegal],
      ],
    ],
  ];
  return (
    <footer className="mw-site wm-dark text-white">
      <div className={cx(container, "grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]")}>
        <div className="flex flex-col gap-4">
          <Wordmark className="text-[24px]" />
          <LangSwitch dark />
          <p className="max-w-[320px] text-[14px] text-mist">{f.tagline}</p>
        </div>
        {groups.map(([title, links]) => (
          <div key={title} className="flex flex-col gap-3">
            <span className="text-[13px] font-bold tracking-[0.14em] text-gold uppercase">{title}</span>
            <ul className="flex flex-col gap-2 text-[14px] text-mist">
              {links.map(([href, label]) => (
                <li key={label}>
                  <Link href={href} className="mw-link transition-colors hover:text-white">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className={cx(container, "flex flex-col gap-2 py-6 text-[12px] text-mist sm:flex-row sm:items-center sm:justify-between")}>
          <span>{f.copy}</span>
          <span>{f.marks}</span>
        </div>
      </div>
    </footer>
  );
}

/** Small round button that appears after scrolling and brings the page back to the top. */
export function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 900);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <button
      type="button"
      aria-label="Haut de page"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className={cx(
        "fixed right-5 bottom-5 z-30 flex h-12 w-12 items-center justify-center rounded-full bg-forest text-gold shadow-[0_12px_30px_rgba(6,47,30,.35)] transition-[opacity,transform] duration-300 hover:bg-brand",
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0",
      )}
    >
      <IconArrowUp size={20} />
    </button>
  );
}

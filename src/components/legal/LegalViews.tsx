"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { IconBack, IconChevron, IconFile, IconShield } from "@/components/icons";
import { BackToTop, container, Reveal, SiteFooter, SiteHeader } from "@/components/site/Chrome";
import { SkylineBackdrop } from "@/components/site/Art";
import { cx } from "@/components/ui";
import { useI18n } from "@/i18n/I18nProvider";
import { LEGAL_DOCS, LEGAL_UPDATED, LEGAL_VERSION, legalDoc } from "@/legal/documents";
import { headings, Markdown } from "./Markdown";

const T = {
  fr: {
    home: "Accueil",
    legal: "Documents légaux",
    indexTitle: "Documents légaux",
    indexText: "Tout ce qui encadre votre utilisation de MyWallet : votre contrat, vos données, nos tarifs et vos recours. Rédigé pour être lu.",
    customers: "Pour nos clients",
    team: "Pour l'équipe MyWallet",
    version: "Version {v} · mise à jour le {d}",
    onPage: "Sur cette page",
    others: "Autres documents",
    print: "Imprimer ou enregistrer en PDF",
    read: "Lire",
    frOnly: "",
    questions: "Une question sur ce document ?",
    contact: "Contactez-nous",
  },
  en: {
    home: "Home",
    legal: "Legal documents",
    indexTitle: "Legal documents",
    indexText: "Everything that frames your use of MyWallet: your contract, your data, our fees and your remedies.",
    customers: "For our customers",
    team: "For the MyWallet team",
    version: "Version {v} · updated {d}",
    onPage: "On this page",
    others: "Other documents",
    print: "Print or save as PDF",
    read: "Read",
    frOnly: "These documents are currently published in French, which is the binding version. An English translation will follow.",
    questions: "A question about this document?",
    contact: "Contact us",
  },
};

function useT() {
  const { locale } = useI18n();
  const t = T[locale === "fr" ? "fr" : "en"];
  const date = new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date(LEGAL_UPDATED));
  return { t, version: t.version.replace("{v}", LEGAL_VERSION).replace("{d}", date) };
}

function Band({ crumbs, title, text, meta }: { crumbs: [string, string?][]; title: string; text: string; meta?: ReactNode }) {
  return (
    <section className="wm-dark relative overflow-hidden text-white print:bg-white print:text-ink">
      <SkylineBackdrop className="pointer-events-none absolute inset-x-0 bottom-0 h-[70%] w-full opacity-50 print:hidden" />
      <div className={cx(container, "mw-stagger relative flex flex-col gap-4 pt-[118px] pb-14 print:pt-6")}>
        <nav aria-label="Fil d'Ariane" className="flex flex-wrap items-center gap-1.5 text-[13px] text-mist print:hidden">
          {crumbs.map(([label, href], i) => (
            <span key={label} className="flex items-center gap-1.5">
              {i > 0 && <IconChevron size={13} className="opacity-60" />}
              {href ? (
                <Link href={href} className="hover:text-white">
                  {label}
                </Link>
              ) : (
                <span className="text-white">{label}</span>
              )}
            </span>
          ))}
        </nav>
        <h1 className="max-w-[820px] text-[34px] leading-tight font-bold sm:text-[46px]">{title}</h1>
        <p className="max-w-[680px] text-[16.5px] leading-relaxed text-mist print:text-muted">{text}</p>
        {meta}
      </div>
    </section>
  );
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-white">
      <div className="print:hidden">
        <SiteHeader />
      </div>
      <main className="flex-1">{children}</main>
      <div className="print:hidden">
        <SiteFooter />
        <BackToTop />
      </div>
    </div>
  );
}

export function LegalIndex() {
  const { t, version } = useT();
  const groups: [string, typeof LEGAL_DOCS][] = [
    [t.customers, LEGAL_DOCS.filter((d) => d.audience === "public")],
    [t.team, LEGAL_DOCS.filter((d) => d.audience === "internal")],
  ];
  return (
    <Shell>
      <Band
        crumbs={[[t.home, "/"], [t.legal]]}
        title={t.indexTitle}
        text={t.indexText}
        meta={<span className="text-[13px] font-semibold text-gold">{version}</span>}
      />
      <div className={cx(container, "flex flex-col gap-12 py-14")}>
        {t.frOnly && <p className="rounded-2xl bg-info-soft px-5 py-3.5 text-[14px] font-medium text-info">{t.frOnly}</p>}
        {groups.map(([title, docs]) => (
          <section key={title} className="flex flex-col gap-5">
            <h2 className="text-[13px] font-bold tracking-[0.16em] text-gold-ink uppercase">{title}</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {docs.map((d, i) => (
                <Reveal key={d.slug} delay={(i % 3) * 80}>
                  <Link href={`/legal/${d.slug}`} className="mw-lift group flex h-full flex-col gap-3 rounded-[22px] border border-line bg-white p-6">
                    <span className={cx("flex h-11 w-11 items-center justify-center rounded-xl", d.audience === "internal" ? "bg-forest text-gold" : "bg-brand-soft text-brand")}>
                      {d.audience === "internal" ? <IconShield size={20} /> : <IconFile size={20} />}
                    </span>
                    <h3 className="text-[18px] font-bold text-forest">{d.title}</h3>
                    <p className="flex-1 text-[14px] leading-relaxed text-muted">{d.summary}</p>
                    <span className="flex items-center gap-1 text-[14px] font-bold text-brand">
                      {t.read}
                      <IconChevron size={15} className="transition-transform duration-300 group-hover:translate-x-1" />
                    </span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </section>
        ))}
      </div>
    </Shell>
  );
}

export function LegalDocView({ slug }: { slug: string }) {
  const { t, version } = useT();
  const doc = legalDoc(slug)!;
  const toc = useMemo(() => headings(doc.body), [doc.body]);
  const [active, setActive] = useState(toc[0]?.id ?? "");

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const els = toc.map((h) => document.getElementById(h.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-20% 0px -70% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [toc]);

  return (
    <Shell>
      <Band
        crumbs={[[t.home, "/"], [t.legal, "/legal"], [doc.title]]}
        title={doc.title}
        text={doc.summary}
        meta={
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[13px] font-semibold text-gold">{version}</span>
            <button
              type="button"
              onClick={() => window.print()}
              className="mw-press rounded-full border border-white/20 px-3.5 py-1.5 text-[13px] font-semibold text-white hover:bg-white/10 print:hidden"
            >
              {t.print}
            </button>
          </div>
        }
      />
      <div className={cx(container, "grid gap-10 py-12 lg:grid-cols-[260px_minmax(0,1fr)] lg:py-16")}>
        <aside className="hidden lg:block print:hidden">
          <div className="sticky top-[96px] flex flex-col gap-8">
            <nav aria-label={t.onPage} className="flex flex-col gap-1">
              <span className="mb-2 text-[12px] font-bold tracking-[0.16em] text-gold-ink uppercase">{t.onPage}</span>
              {toc.map((h) => (
                <a
                  key={h.id}
                  href={`#${h.id}`}
                  className={cx(
                    "border-l-2 py-1.5 pl-3.5 text-[13.5px] leading-snug transition-colors duration-200",
                    active === h.id ? "border-gold font-semibold text-forest" : "border-line text-muted hover:border-brand/40 hover:text-ink",
                  )}
                >
                  {h.text}
                </a>
              ))}
            </nav>
          </div>
        </aside>
        <article className="min-w-0">
          {t.frOnly && <p className="mb-8 rounded-2xl bg-info-soft px-5 py-3.5 text-[14px] font-medium text-info print:hidden">{t.frOnly}</p>}
          <div className="max-w-[760px] text-[16px] text-ink/90">
            <Markdown source={doc.body} />
          </div>
          <div className="mt-14 flex max-w-[760px] flex-col gap-6 border-t border-line pt-8 print:hidden">
            <div className="wm-dark flex flex-wrap items-center justify-between gap-4 rounded-[22px] p-6 text-white">
              <span className="font-display text-[19px] font-bold">{t.questions}</span>
              <Link href="/legal/reclamations" className="mw-press rounded-xl bg-gold px-5 py-3 text-[14px] font-bold text-forest">
                {t.contact}
              </Link>
            </div>
            <div className="flex flex-col gap-3">
              <span className="text-[12px] font-bold tracking-[0.16em] text-gold-ink uppercase">{t.others}</span>
              <div className="flex flex-wrap gap-2">
                {LEGAL_DOCS.filter((d) => d.slug !== slug).map((d) => (
                  <Link key={d.slug} href={`/legal/${d.slug}`} className="mw-press rounded-full border border-line px-3.5 py-2 text-[13.5px] font-semibold text-ink hover:border-brand/40 hover:text-brand">
                    {d.title}
                  </Link>
                ))}
              </div>
            </div>
            <Link href="/legal" className="flex w-fit items-center gap-1.5 text-[14px] font-bold text-brand">
              <IconBack size={16} /> {t.legal}
            </Link>
          </div>
        </article>
      </div>
    </Shell>
  );
}

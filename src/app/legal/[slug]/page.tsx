import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LegalDocView } from "@/components/legal/LegalViews";
import { LEGAL_DOCS, legalDoc } from "@/legal/documents";

export function generateStaticParams() {
  return LEGAL_DOCS.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const doc = legalDoc((await params).slug);
  return doc ? { title: `${doc.title} · MyWallet`, description: doc.summary } : {};
}

export default async function LegalDocPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!legalDoc(slug)) notFound();
  return <LegalDocView slug={slug} />;
}

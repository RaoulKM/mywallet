import type { Metadata } from "next";
import { LegalIndex } from "@/components/legal/LegalViews";

export const metadata: Metadata = {
  title: "Documents légaux · MyWallet",
  description: "Conditions d'utilisation, confidentialité, tarifs, réclamations et autres documents légaux de MyWallet.",
};

export default function LegalIndexPage() {
  return <LegalIndex />;
}

import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { themeBootScript } from "@/lib/themeScript";

// Maquette v2: Manrope everywhere, soft weights (400 to 600).
const display = Manrope({ variable: "--font-bank", subsets: ["latin"], weight: ["400", "500", "600"] });

export const metadata: Metadata = {
  title: { default: "MyWallet", template: "%s · MyWallet" },
  description: "Save and send money with MTN MoMo.",
};

export const viewport: Viewport = {
  themeColor: "#0B4A2F",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${display.variable} h-full antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body className="min-h-full font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

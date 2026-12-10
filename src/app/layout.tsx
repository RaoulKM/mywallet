import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { themeBootScript } from "@/lib/themeScript";

// Screen-friendly pairing: Manrope (solid, modern) for titles and amounts, Inter (very legible) for text.
const display = Manrope({ variable: "--font-bank", subsets: ["latin"], weight: ["500", "600", "700", "800"] });
const text = Inter({ variable: "--font-text", subsets: ["latin"], weight: ["400", "500", "600", "700"] });

export const metadata: Metadata = {
  title: { default: "MyWallet", template: "%s · MyWallet" },
  description: "Save and send money with MTN MoMo.",
};

export const viewport: Viewport = {
  themeColor: "#062F1E",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${display.variable} ${text.variable} h-full antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body className="min-h-full font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

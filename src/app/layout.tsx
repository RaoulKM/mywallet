import type { Metadata, Viewport } from "next";
import { Source_Sans_3, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

// Bank-style pairing: a classic serif for titles and amounts, a sober sans for text.
const serif = Source_Serif_4({ variable: "--font-bank", subsets: ["latin"], weight: ["400", "600", "700", "800"] });
const sans = Source_Sans_3({ variable: "--font-text", subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

export const metadata: Metadata = {
  title: { default: "MyWallet", template: "%s · MyWallet" },
  description: "Save and send money with MTN MoMo.",
};

export const viewport: Viewport = {
  themeColor: "#062F1E",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

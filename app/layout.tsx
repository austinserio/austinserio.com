import type { Metadata, Viewport } from "next";
import { DM_Mono, Jost, Outfit } from "next/font/google";
import SkyStage from "@/components/SkyStage";
import "./globals.css";

const outfit = Outfit({ subsets: ["latin"], weight: ["200", "300", "400", "500", "600", "700"], variable: "--font-outfit" });
const jost = Jost({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-jost" });
const dmMono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-dm-mono" });

const title = "Austin Serio — Product designer & engineer";
const description = "I design and build products from research to production, across healthcare, language tech, and civic data.";

export const metadata: Metadata = {
  // Set NEXT_PUBLIC_SITE_URL at build time so share images resolve to the real domain.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title,
  description,
  openGraph: { title, description, type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = { themeColor: "#04060e" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${outfit.variable} ${jost.variable} ${dmMono.variable}`}>
      <body>
        <SkyStage>{children}</SkyStage>
      </body>
    </html>
  );
}

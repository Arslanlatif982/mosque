import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Marcellus } from "next/font/google";
import type { ReactNode } from "react";
import { siteUrl } from "@/lib/config";
import { getContent } from "@/lib/store";
import "./globals.css";

const display = Marcellus({ weight: "400", subsets: ["latin"], variable: "--font-display" });
const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-body" });

/** Pages are made when they are opened, so an edit in the panel shows at once. */
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { general } = await getContent();
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: `${general.name}, Greenock`, template: "%s | IMC Greenock" },
    description: general.description,
    openGraph: { type: "website", siteName: general.name, locale: "en_GB" },
    twitter: { card: "summary_large_image" },
  };
}
export const viewport: Viewport = { themeColor: "#0c3b2e" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}

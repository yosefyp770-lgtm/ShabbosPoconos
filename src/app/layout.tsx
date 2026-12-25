import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { EVENT } from "@/lib/config";
import SiteChrome from "@/components/SiteChrome";

// Self-hosted (SIL Open Font License) so builds don't depend on Google Fonts.
const italiana = localFont({
  src: "./fonts/italiana-latin-400-normal.woff2",
  variable: "--font-italiana",
  weight: "400",
});

const sourceSerif = localFont({
  src: [
    { path: "./fonts/source-serif-4-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "./fonts/source-serif-4-latin-700-normal.woff2", weight: "700", style: "normal" },
    { path: "./fonts/source-serif-4-latin-400-italic.woff2", weight: "400", style: "italic" },
    { path: "./fonts/source-serif-4-latin-600-italic.woff2", weight: "600", style: "italic" },
  ],
  variable: "--font-source-serif",
});

const encodeSans = localFont({
  src: [
    { path: "./fonts/encode-sans-expanded-latin-500-normal.woff2", weight: "500" },
    { path: "./fonts/encode-sans-expanded-latin-600-normal.woff2", weight: "600" },
  ],
  variable: "--font-encode",
});

const jost = localFont({
  src: [
    { path: "./fonts/jost-latin-400-normal.woff2", weight: "400" },
    { path: "./fonts/jost-latin-500-normal.woff2", weight: "500" },
    { path: "./fonts/jost-latin-600-normal.woff2", weight: "600" },
  ],
  variable: "--font-jost",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://shabbosinthepoconos.com"
  ),
  title: {
    default: `${EVENT.name} — ${EVENT.dateRangeGregorian}`,
    template: `%s — ${EVENT.name}`,
  },
  description: `${EVENT.tagline}. ${EVENT.dateRangeGregorian} at ${EVENT.venueName}, ${EVENT.venueRegion}, featuring ${EVENT.featuring}.`,
  openGraph: {
    title: `${EVENT.name} — ${EVENT.dateRangeGregorian}`,
    description: `${EVENT.tagline}. ${EVENT.venueName}, ${EVENT.venueRegion}. Featuring ${EVENT.featuring}.`,
    images: [{ url: "/images/home/share.jpg", width: 1200, height: 630 }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${italiana.variable} ${sourceSerif.variable} ${encodeSans.variable} ${jost.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-cream text-navy">
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}

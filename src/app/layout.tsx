import type { Metadata } from "next";
import { Playfair_Display, Cormorant_Garamond, Jost } from "next/font/google";
import "./globals.css";
import { EVENT } from "@/lib/config";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import StickyBookBar from "@/components/StickyBookBar";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  style: ["italic", "normal"],
  weight: ["400", "500", "600"],
});

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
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
    images: ["/images/flyer.jpg"],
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
      className={`${playfair.variable} ${cormorant.variable} ${jost.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-cream text-navy">
        <SiteHeader />
        <main className="flex-1 pb-24 md:pb-0">{children}</main>
        <SiteFooter />
        <StickyBookBar />
      </body>
    </html>
  );
}

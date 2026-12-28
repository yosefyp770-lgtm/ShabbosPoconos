import { EVENT } from "@/lib/config";
import { getSiteSettings } from "@/lib/data/priceTable";
import Hero from "@/components/home/Hero";
import Highlights from "@/components/home/Highlights";
import EitanKatzFeature from "@/components/home/EitanKatzFeature";
import CulinaryFeature from "@/components/home/CulinaryFeature";
import HotelSection from "@/components/home/HotelSection";
import FAQ from "@/components/home/FAQ";
import ConcertBanner from "@/components/home/ConcertBanner";
import ContactSection from "@/components/home/ContactSection";

// Whether bookings are open is admin-editable and must always be current.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const settings = await getSiteSettings();

  const eventJsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: EVENT.name,
    description: EVENT.tagline,
    startDate: "2027-01-29",
    endDate: "2027-01-31",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    location: {
      "@type": "Place",
      name: EVENT.venueName,
      address: EVENT.venueAddress,
    },
    image: ["/images/home/share.jpg"],
    performer: {
      "@type": "Person",
      name: EVENT.featuring,
    },
    offers: {
      "@type": "Offer",
      url: "/book",
      availability: settings.bookingsOpen
        ? "https://schema.org/InStock"
        : "https://schema.org/SoldOut",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(eventJsonLd) }}
      />
      <Hero />
      <Highlights />
      <EitanKatzFeature />
      <CulinaryFeature />
      <HotelSection />
      <FAQ />
      <ConcertBanner />
      <ContactSection />
    </>
  );
}

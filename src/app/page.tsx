import { EVENT } from "@/lib/config";
import { getSiteSettings } from "@/lib/data/priceTable";
import Hero from "@/components/home/Hero";
import Highlights from "@/components/home/Highlights";
import EitanKatzFeature from "@/components/home/EitanKatzFeature";
import CulinaryFeature from "@/components/home/CulinaryFeature";
import RoomsPricing from "@/components/home/RoomsPricing";
import HotelSection from "@/components/home/HotelSection";
import FAQ from "@/components/home/FAQ";
import ContactSection from "@/components/home/ContactSection";

// Prices and room types are admin-editable and must always be current.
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
      price: settings.priceTable.roomTypes[0]?.roomPriceCents
        ? (settings.priceTable.roomTypes[0].roomPriceCents / 100).toFixed(2)
        : undefined,
      priceCurrency: "USD",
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
      <RoomsPricing
        roomTypes={settings.roomTypeDetails}
        adultMealCents={settings.priceTable.adultMealCents}
        childMealCents={settings.priceTable.childMealCents}
        cribCents={settings.priceTable.cribCents}
        cotCents={settings.priceTable.cotCents}
      />
      <HotelSection />
      <FAQ />
      <ContactSection />
    </>
  );
}

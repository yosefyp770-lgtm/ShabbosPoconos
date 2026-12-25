import "server-only";

export interface AddressSuggestion {
  /** Set when the full address (with ZIP) must be fetched once chosen. */
  id: string | null;
  text: string;
}

export interface AddressSearchResult {
  suggestions: AddressSuggestion[];
  /** Credit the provider requires next to its suggestions. */
  attribution: string;
}

const TIMEOUT_MS = 3000;
const googleKey = () => process.env.GOOGLE_PLACES_API_KEY?.trim();

/** Google when GOOGLE_PLACES_API_KEY is set, otherwise OpenStreetMap (free, less complete). */
export async function searchAddresses(q: string, session: string): Promise<AddressSearchResult> {
  const key = googleKey();
  return key ? searchGoogle(q, session, key) : searchOpenStreetMap(q);
}

async function searchGoogle(q: string, session: string, key: string): Promise<AddressSearchResult> {
  const res = await fetch("https://places.googleapis.com/v1/places:autocomplete", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": key,
      "X-Goog-FieldMask":
        "suggestions.placePrediction.placeId,suggestions.placePrediction.text.text",
    },
    body: JSON.stringify({
      input: q,
      sessionToken: session,
      includedRegionCodes: ["us", "ca"],
      includedPrimaryTypes: ["street_address", "premise", "subpremise"],
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`Google address search failed: ${res.status}`);
  const data = (await res.json()) as {
    suggestions?: { placePrediction?: { placeId: string; text: { text: string } } }[];
  };
  return {
    attribution: "Google Maps",
    suggestions: (data.suggestions ?? []).flatMap((s) =>
      s.placePrediction
        ? [{ id: s.placePrediction.placeId, text: s.placePrediction.text.text }]
        : []
    ),
  };
}

/** Full address, including ZIP, for a chosen Google suggestion. */
export async function getFullAddress(id: string, session: string): Promise<string | null> {
  const key = googleKey();
  if (!key) return null;
  const res = await fetch(
    `https://places.googleapis.com/v1/places/${encodeURIComponent(id)}?sessionToken=${encodeURIComponent(session)}`,
    {
      headers: { "X-Goog-Api-Key": key, "X-Goog-FieldMask": "formattedAddress" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    }
  );
  if (!res.ok) throw new Error(`Google address lookup failed: ${res.status}`);
  const data = (await res.json()) as { formattedAddress?: string };
  return data.formattedAddress ?? null;
}

interface PhotonProperties {
  housenumber?: string;
  street?: string;
  city?: string;
  district?: string;
  state?: string;
  postcode?: string;
}

export function formatPhotonAddress(p: PhotonProperties): string | null {
  if (!p.housenumber || !p.street) return null;
  const town = p.city ?? p.district;
  const region = [p.state, p.postcode].filter(Boolean).join(" ");
  return [`${p.housenumber} ${p.street}`, town, region].filter(Boolean).join(", ");
}

async function searchOpenStreetMap(q: string): Promise<AddressSearchResult> {
  const params = new URLSearchParams({
    q,
    limit: "6",
    lang: "en",
    layer: "house",
    bbox: "-125,24,-60,55", // US and southern Canada
    lat: "40.7",
    lon: "-74.2",
  });
  const res = await fetch(`https://photon.komoot.io/api?${params}`, {
    headers: { "User-Agent": "ShabbosInThePoconos/1.0 (shabbospoconos@gmail.com)" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`OpenStreetMap address search failed: ${res.status}`);
  const data = (await res.json()) as { features?: { properties: PhotonProperties }[] };
  const texts = (data.features ?? [])
    .map((f) => formatPhotonAddress(f.properties))
    .filter((t): t is string => t !== null);
  return {
    attribution: "© OpenStreetMap contributors",
    suggestions: [...new Set(texts)].map((text) => ({ id: null, text })),
  };
}

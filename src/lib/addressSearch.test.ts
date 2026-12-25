import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { formatPhotonAddress, getFullAddress, searchAddresses } from "./addressSearch";

const fetchMock = vi.fn();
const reply = (body: unknown) =>
  fetchMock.mockResolvedValueOnce({ ok: true, json: async () => body });

beforeEach(() => vi.stubGlobal("fetch", fetchMock));
afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("address search", () => {
  it("uses Google when a key is set and keeps the key out of the URL", async () => {
    vi.stubEnv("GOOGLE_PLACES_API_KEY", "test-key");
    reply({ suggestions: [{ placePrediction: { placeId: "p1", text: { text: "1 Main St" } } }, {}] });
    const found = await searchAddresses("1 main", "session-1");
    expect(found.suggestions).toEqual([{ id: "p1", text: "1 Main St" }]);
    expect(String(fetchMock.mock.calls[0][0])).not.toContain("test-key");

    reply({ formattedAddress: "1 Main St, Lakewood, NJ 08701, USA" });
    expect(await getFullAddress("p1", "session-1")).toContain("08701");
  });

  it("falls back to OpenStreetMap without a key and drops incomplete or repeated results", async () => {
    vi.stubEnv("GOOGLE_PLACES_API_KEY", "");
    const house = { housenumber: "1", street: "Main St", city: "Lakewood", state: "New Jersey", postcode: "08701" };
    reply({ features: [{ properties: house }, { properties: house }, { properties: { street: "Main St" } }] });
    const found = await searchAddresses("1 main", "session-1");
    expect(found.suggestions).toEqual([{ id: null, text: "1 Main St, Lakewood, New Jersey 08701" }]);
  });

  it("formats an address that has no town or ZIP", () => {
    expect(formatPhotonAddress({ housenumber: "5", street: "Oak Rd" })).toBe("5 Oak Rd");
  });
});

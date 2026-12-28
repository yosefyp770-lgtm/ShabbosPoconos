import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { escapeHtml } from "./templates";

describe("escapeHtml", () => {
  it("shows what a guest typed instead of running it as HTML", () => {
    expect(escapeHtml('<a href="x">Tom & Co\'s</a>')).toBe(
      "&lt;a href=&quot;x&quot;&gt;Tom &amp; Co&#39;s&lt;/a&gt;"
    );
  });
  it("turns a missing value into an empty string", () => {
    expect(escapeHtml(null)).toBe("");
  });
});

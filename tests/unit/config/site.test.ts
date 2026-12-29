import { describe, expect, it } from "vitest";
import { brand } from "@/config/brand";
import { normalizeBaseUrl } from "@/config/site";

describe("brand configuration", () => {
  it("uses the approved name and tagline", () => {
    expect(brand.name).toBe("CivicWeave");
    expect(brand.tagline).toBe("From community reports to city action.");
  });

  it("credits the project creator", () => {
    expect(brand.creator.name).toBe("Lamia Kajal");
  });
});

describe("normalizeBaseUrl", () => {
  it("removes trailing slashes and whitespace", () => {
    expect(normalizeBaseUrl(" https://example.com/// ")).toBe("https://example.com");
    expect(normalizeBaseUrl("http://localhost:3000")).toBe("http://localhost:3000");
  });
});

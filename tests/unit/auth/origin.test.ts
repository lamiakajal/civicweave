import { describe, expect, it } from "vitest";
import { isMutatingMethod, isSameOrigin } from "@/server/http/origin";

describe("same-origin check", () => {
  const url = "https://civicweave.example/api/v1/users/me";

  it("accepts the same origin and requests without an Origin header", () => {
    expect(isSameOrigin("https://civicweave.example", url)).toBe(true);
    expect(isSameOrigin(null, url)).toBe(true);
  });

  it("rejects another origin, another port and malformed values", () => {
    expect(isSameOrigin("https://evil.example", url)).toBe(false);
    expect(isSameOrigin("https://civicweave.example:8443", url)).toBe(false);
    expect(isSameOrigin("not a url", url)).toBe(false);
  });

  it("recognises unsafe HTTP methods", () => {
    expect(isMutatingMethod("patch")).toBe(true);
    expect(isMutatingMethod("POST")).toBe(true);
    expect(isMutatingMethod("GET")).toBe(false);
  });
});

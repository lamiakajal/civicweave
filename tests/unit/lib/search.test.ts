import { describe, expect, it } from "vitest";
import { buildPageMeta } from "@/lib/pagination";
import { buildQueryString } from "@/lib/query-string";
import { escapeRegExp, parseReferenceQuery } from "@/lib/search";

describe("search helpers", () => {
  it("escapes regular expression characters", () => {
    expect(escapeRegExp("a.b*c(1)")).toBe("a\\.b\\*c\\(1\\)");
    expect(new RegExp(escapeRegExp("road (A1)+")).test("Cracked road (A1)+ surface")).toBe(true);
  });

  it("reads reference numbers in common spellings", () => {
    expect(parseReferenceQuery("CW-000042")).toBe(42);
    expect(parseReferenceQuery("cw 42")).toBe(42);
    expect(parseReferenceQuery(" 7 ")).toBe(7);
  });

  it("does not treat ordinary words or zero as a reference", () => {
    expect(parseReferenceQuery("pothole")).toBe(null);
    expect(parseReferenceQuery("0")).toBe(null);
    expect(parseReferenceQuery("42 main street")).toBe(null);
  });
});

describe("pagination and query strings", () => {
  it("computes total pages, with at least one page", () => {
    expect(buildPageMeta(1, 10, 0).totalPages).toBe(1);
    expect(buildPageMeta(1, 10, 10).totalPages).toBe(1);
    expect(buildPageMeta(2, 10, 11).totalPages).toBe(2);
  });

  it("keeps only meaningful parameters", () => {
    expect(buildQueryString({ page: 2, status: "", q: undefined, sort: "oldest" })).toBe("?page=2&sort=oldest");
    expect(buildQueryString({})).toBe("");
    expect(buildQueryString({ q: "a b&c" })).toBe("?q=a+b%26c");
  });
});

import { describe, expect, it } from "vitest";
import { fail, ok } from "@/server/http/response";

describe("API response helpers", () => {
  it("wraps successful data in a data envelope and disables caching", async () => {
    const response = ok({ hello: "world" });
    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(await response.json()).toEqual({ data: { hello: "world" } });
  });

  it("includes meta and a custom status when provided", async () => {
    const response = ok([1, 2], { status: 201, meta: { total: 2 } });
    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ data: [1, 2], meta: { total: 2 } });
  });

  it("maps error codes to HTTP status codes", () => {
    expect(fail("validation_failed", "bad").status).toBe(422);
    expect(fail("unauthenticated", "no").status).toBe(401);
    expect(fail("forbidden", "no").status).toBe(403);
    expect(fail("not_found", "no").status).toBe(404);
    expect(fail("internal_error", "no").status).toBe(500);
    expect(fail("service_unavailable", "no").status).toBe(503);
  });

  it("returns an error envelope with optional details", async () => {
    const body = await fail("validation_failed", "Check the form", { title: "Required" }).json();
    expect(body).toEqual({
      error: { code: "validation_failed", message: "Check the form", details: { title: "Required" } },
    });
    const plain = await fail("not_found", "Missing").json();
    expect(plain).toEqual({ error: { code: "not_found", message: "Missing" } });
  });
});

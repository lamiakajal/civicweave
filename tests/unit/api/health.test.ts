import { describe, expect, it } from "vitest";
import { GET } from "@/app/api/v1/health/route";

describe("GET /api/v1/health", () => {
  it("reports the service as healthy", async () => {
    const response = GET();
    expect(response.status).toBe(200);
    const { data } = await response.json();
    expect(data.status).toBe("ok");
    expect(data.service).toBe("CivicWeave");
    expect(Number.isNaN(Date.parse(data.time))).toBe(false);
  });
});

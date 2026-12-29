import { describe, expect, it } from "vitest";
import { parseServerEnv } from "@/server/config/env.schema";

describe("server environment", () => {
  it("applies defaults when optional values are missing", () => {
    const env = parseServerEnv({});
    expect(env.NODE_ENV).toBe("development");
    expect(env.MONGODB_DB_NAME).toBe("civicweave");
    expect(env.NEXT_PUBLIC_APP_URL).toBe("http://localhost:3000");
    expect(env.MONGODB_URI).toBeUndefined();
  });

  it("treats blank values as unset", () => {
    const env = parseServerEnv({ MONGODB_URI: "", BETTER_AUTH_SECRET: "" });
    expect(env.MONGODB_URI).toBeUndefined();
    expect(env.BETTER_AUTH_SECRET).toBeUndefined();
  });

  it("accepts mongodb and mongodb+srv connection strings", () => {
    expect(parseServerEnv({ MONGODB_URI: "mongodb://localhost:27017" }).MONGODB_URI).toBeDefined();
    expect(parseServerEnv({ MONGODB_URI: "mongodb+srv://cluster.example.net" }).MONGODB_URI).toBeDefined();
  });

  it("rejects a malformed connection string", () => {
    expect(() => parseServerEnv({ MONGODB_URI: "postgres://nope" })).toThrow(/MONGODB_URI/);
  });

  it("rejects a short auth secret without echoing its value", () => {
    const secret = "too-short-secret";
    let message = "";
    try {
      parseServerEnv({ BETTER_AUTH_SECRET: secret });
    } catch (error) {
      message = (error as Error).message;
    }
    expect(message).toMatch(/BETTER_AUTH_SECRET/);
    expect(message).not.toContain(secret);
  });
});

import { describe, expect, it } from "vitest";
import {
  haversineDistanceMeters,
  isPlausibleCoordinates,
  isValidCoordinates,
  isValidLatitude,
  isValidLongitude,
  isWithinRadius,
} from "@/domain/geo";

describe("coordinate validation", () => {
  it("accepts values inside the valid ranges", () => {
    expect(isValidLatitude(90)).toBe(true);
    expect(isValidLatitude(-90)).toBe(true);
    expect(isValidLongitude(180)).toBe(true);
    expect(isValidCoordinates({ latitude: 23.8, longitude: 90.4 })).toBe(true);
  });

  it("rejects out-of-range, NaN and infinite values", () => {
    expect(isValidLatitude(90.0001)).toBe(false);
    expect(isValidLongitude(-180.5)).toBe(false);
    expect(isValidLatitude(Number.NaN)).toBe(false);
    expect(isValidLongitude(Number.POSITIVE_INFINITY)).toBe(false);
  });

  it("flags 0,0 as implausible even though it is in range", () => {
    expect(isValidCoordinates({ latitude: 0, longitude: 0 })).toBe(true);
    expect(isPlausibleCoordinates({ latitude: 0, longitude: 0 })).toBe(false);
    expect(isPlausibleCoordinates({ latitude: 0, longitude: 0.5 })).toBe(true);
  });
});

describe("distance helpers", () => {
  it("returns zero for identical points", () => {
    const point = { latitude: 10, longitude: 20 };
    expect(haversineDistanceMeters(point, point)).toBe(0);
  });

  it("measures one degree of longitude on the equator at about 111 km", () => {
    const d = haversineDistanceMeters({ latitude: 0, longitude: 0 }, { latitude: 0, longitude: 1 });
    expect(Math.abs(d - 111_195)).toBeLessThan(100);
  });

  it("checks whether two points are inside a radius", () => {
    const a = { latitude: 40, longitude: -74 };
    const near = { latitude: 40.0005, longitude: -74 };
    expect(isWithinRadius(a, near, 100)).toBe(true);
    expect(isWithinRadius(a, near, 10)).toBe(false);
  });
});

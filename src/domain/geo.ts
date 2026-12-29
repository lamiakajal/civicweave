export interface Coordinates {
  latitude: number;
  longitude: number;
}

const EARTH_RADIUS_METERS = 6_371_000;

export function isValidLatitude(value: number): boolean {
  return Number.isFinite(value) && value >= -90 && value <= 90;
}

export function isValidLongitude(value: number): boolean {
  return Number.isFinite(value) && value >= -180 && value <= 180;
}

export function isValidCoordinates(point: Coordinates): boolean {
  return isValidLatitude(point.latitude) && isValidLongitude(point.longitude);
}

/**
 * Range-valid coordinates, excluding exactly 0,0. That point is open ocean and
 * usually means a device or form sent an empty value instead of a real fix.
 */
export function isPlausibleCoordinates(point: Coordinates): boolean {
  return isValidCoordinates(point) && !(point.latitude === 0 && point.longitude === 0);
}

const toRadians = (degrees: number): number => (degrees * Math.PI) / 180;

/** Great-circle distance in meters (haversine formula). */
export function haversineDistanceMeters(a: Coordinates, b: Coordinates): number {
  const dLat = toRadians(b.latitude - a.latitude);
  const dLon = toRadians(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(a.latitude)) * Math.cos(toRadians(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function isWithinRadius(a: Coordinates, b: Coordinates, radiusMeters: number): boolean {
  return haversineDistanceMeters(a, b) <= radiusMeters;
}

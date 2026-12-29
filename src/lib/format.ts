import { regional } from "@/config/site";

const dateFormat = new Intl.DateTimeFormat(regional.locale, { dateStyle: "medium", timeZone: regional.timeZone });
const dateTimeFormat = new Intl.DateTimeFormat(regional.locale, {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: regional.timeZone,
});

export const formatDate = (iso: string): string => dateFormat.format(new Date(iso));
export const formatDateTime = (iso: string): string => `${dateTimeFormat.format(new Date(iso))} UTC`;

export function formatDistance(meters: number): string {
  return meters < 1000 ? `${meters} m away` : `${(meters / 1000).toFixed(1)} km away`;
}

"use client";

import { useState } from "react";
import { ExternalLink, LocateFixed } from "lucide-react";
import { Button } from "@/components/ui/button";
import { isPlausibleCoordinates, type Coordinates } from "@/domain/geo";

interface LocationFieldProps {
  value: Coordinates | null;
  onChange: (value: Coordinates | null) => void;
  error?: string;
  disabled?: boolean;
}

const GEO_ERRORS: Record<number, string> = {
  1: "Location access was blocked. Allow it in your browser settings, or enter coordinates below.",
  2: "Your device could not determine its position. Enter coordinates below.",
  3: "Finding your position took too long. Try again, or enter coordinates below.",
};

export function LocationField({ value, onChange, error, disabled }: LocationFieldProps) {
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [latText, setLatText] = useState("");
  const [lngText, setLngText] = useState("");

  function locate() {
    if (!("geolocation" in navigator)) {
      setStatus("This browser does not support location. Enter coordinates below.");
      return;
    }
    setBusy(true);
    setStatus("Finding your position…");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const point = { latitude: Number(position.coords.latitude.toFixed(6)), longitude: Number(position.coords.longitude.toFixed(6)) };
        setLatText(String(point.latitude));
        setLngText(String(point.longitude));
        onChange(point);
        setStatus(`Location set from GPS (accuracy about ${Math.round(position.coords.accuracy)} m).`);
        setBusy(false);
      },
      (failure) => {
        setStatus(GEO_ERRORS[failure.code] ?? "Could not get your location.");
        setBusy(false);
      },
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 0 },
    );
  }

  function onManualChange(nextLat: string, nextLng: string) {
    setLatText(nextLat);
    setLngText(nextLng);
    const latitude = Number(nextLat);
    const longitude = Number(nextLng);
    const filled = nextLat.trim() !== "" && nextLng.trim() !== "";
    const point = { latitude, longitude };
    if (filled && Number.isFinite(latitude) && Number.isFinite(longitude) && isPlausibleCoordinates(point)) {
      onChange(point);
      setStatus("Location set from the coordinates you entered.");
    } else {
      onChange(null);
      setStatus(filled ? "Those coordinates are not valid." : null);
    }
  }

  const inputClass = "h-11 w-full rounded-lg border border-border bg-surface px-3 text-base disabled:opacity-60";

  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-medium">
        Location <span className="text-danger-text">*</span>
      </legend>
      <Button type="button" variant="outline" onClick={locate} disabled={disabled || busy}>
        <LocateFixed className="size-4" aria-hidden="true" />
        {busy ? "Locating…" : "Use my current location"}
      </Button>

      <div aria-live="polite" className="space-y-1 text-sm">
        {status && <p className="text-muted-foreground">{status}</p>}
        {value && (
          <p className="font-medium">
            {value.latitude}, {value.longitude}{" "}
            <a
              href={`https://www.openstreetmap.org/?mlat=${value.latitude}&mlon=${value.longitude}#map=18/${value.latitude}/${value.longitude}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-normal text-accent-text underline underline-offset-4"
            >
              Check on a map <ExternalLink className="size-3" aria-hidden="true" />
            </a>
          </p>
        )}
      </div>

      <details className="rounded-lg border border-border p-3">
        <summary className="cursor-pointer text-sm font-medium">Enter coordinates manually</summary>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-sm">
            <span className="font-medium">Latitude</span>
            <input className={inputClass} inputMode="decimal" value={latText} disabled={disabled} onChange={(e) => onManualChange(e.target.value, lngText)} placeholder="e.g. 23.7806" />
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-medium">Longitude</span>
            <input className={inputClass} inputMode="decimal" value={lngText} disabled={disabled} onChange={(e) => onManualChange(latText, e.target.value)} placeholder="e.g. 90.4070" />
          </label>
        </div>
      </details>

      {error && (
        <p role="alert" className="text-sm text-danger-text">
          {error}
        </p>
      )}
    </fieldset>
  );
}

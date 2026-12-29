"use client";

import { useEffect, useState } from "react";
import { Info } from "lucide-react";
import { StatusBadge } from "@/components/issues/status-badge";
import type { Coordinates } from "@/domain/geo";
import type { IssueStatus } from "@/domain/issue";
import { formatDate, formatDistance } from "@/lib/format";

interface NearbyItem {
  referenceCode: string;
  title: string;
  status: IssueStatus;
  distanceMeters: number;
  createdAt: string;
}

export function NearbyIssues({ coords, category }: { coords: Coordinates | null; category: string }) {
  const [items, setItems] = useState<NearbyItem[]>([]);

  const latitude = coords?.latitude;
  const longitude = coords?.longitude;

  useEffect(() => {
    if (latitude === undefined || longitude === undefined || !category) {
      setItems([]);
      return;
    }
    const controller = new AbortController();
    // Wait briefly so typing coordinates does not fire a request per keystroke.
    const timer = setTimeout(async () => {
      try {
        const query = new URLSearchParams({ latitude: String(latitude), longitude: String(longitude), category });
        const response = await fetch(`/api/v1/issues/nearby?${query}`, { signal: controller.signal });
        if (!response.ok) return setItems([]);
        const body = (await response.json()) as { data?: NearbyItem[] };
        setItems(body.data ?? []);
      } catch {
        // Suggestions are a convenience; a failed lookup is ignored.
      }
    }, 500);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [latitude, longitude, category]);

  if (items.length === 0) return null;

  return (
    <section aria-live="polite" aria-labelledby="nearby-heading" className="space-y-3 rounded-xl border border-border bg-info-soft p-4">
      <div className="flex items-start gap-2">
        <Info className="mt-0.5 size-4 shrink-0 text-info-text" aria-hidden="true" />
        <div>
          <h2 id="nearby-heading" className="text-sm font-semibold text-info-text">
            Similar open reports nearby
          </h2>
          <p className="text-xs text-info-text">If one of these is the same problem, it is already being handled. You can still submit yours.</p>
        </div>
      </div>
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item.referenceCode} className="rounded-lg bg-surface p-3 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-medium">{item.title}</span>
              <StatusBadge status={item.status} />
            </div>
            <p className="text-xs text-muted-foreground">
              {item.referenceCode} · {formatDistance(item.distanceMeters)} · reported {formatDate(item.createdAt)}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

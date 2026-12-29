import "server-only";
import type { IssueCategory, IssueStatus } from "@/domain/issue";
import { formatReferenceCode } from "@/domain/issue";
import { connectToDatabase } from "@/server/db/connection";
import { IssueModel } from "@/server/db/models/issue";

export interface NearbyIssue {
  referenceCode: string;
  title: string;
  status: IssueStatus;
  distanceMeters: number;
  createdAt: string;
}

const RADIUS_METERS = 100;
const WINDOW_DAYS = 30;

/**
 * Open reports of the same category close to a point. Shown to a citizen before
 * submitting, and reused later for duplicate suggestions. Only public fields are
 * returned; reporters are never exposed.
 */
export async function findNearbyIssues(input: {
  latitude: number;
  longitude: number;
  category: IssueCategory;
}): Promise<NearbyIssue[]> {
  await connectToDatabase();
  const since = new Date(Date.now() - WINDOW_DAYS * 86_400_000);

  const rows = await IssueModel.aggregate<{
    referenceNumber: number;
    title: string;
    status: IssueStatus;
    createdAt: Date;
    distanceMeters: number;
  }>([
    {
      $geoNear: {
        near: { type: "Point", coordinates: [input.longitude, input.latitude] },
        key: "location",
        distanceField: "distanceMeters",
        maxDistance: RADIUS_METERS,
        spherical: true,
        query: { category: input.category, status: { $ne: "closed" }, createdAt: { $gte: since } },
      },
    },
    { $limit: 5 },
    { $project: { referenceNumber: 1, title: 1, status: 1, createdAt: 1, distanceMeters: 1 } },
  ]);

  return rows.map((row) => ({
    referenceCode: formatReferenceCode(row.referenceNumber),
    title: row.title,
    status: row.status,
    distanceMeters: Math.round(row.distanceMeters),
    createdAt: row.createdAt.toISOString(),
  }));
}

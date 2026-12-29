import { isLocalImageKey, readLocalImage } from "@/server/storage/local-disk";

export const dynamic = "force-dynamic";

const CONTENT_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

/**
 * Serves photos saved by the local-disk driver (development only). In production
 * photos live on Vercel Blob and never pass through this route.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  if (process.env.NODE_ENV === "production" || !isLocalImageKey(key)) {
    return new Response("Not found", { status: 404 });
  }
  const bytes = await readLocalImage(key);
  if (!bytes) return new Response("Not found", { status: 404 });

  const extension = key.split(".").pop() ?? "";
  return new Response(Buffer.from(bytes), {
    headers: {
      "Content-Type": CONTENT_TYPES[extension] ?? "application/octet-stream",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}

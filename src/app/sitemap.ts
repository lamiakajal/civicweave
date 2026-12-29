import type { MetadataRoute } from "next";
import { siteUrl } from "@/config/site";

const publicPaths = ["/", "/project"];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return publicPaths.map((path) => ({ url: `${siteUrl}${path === "/" ? "" : path}`, lastModified }));
}

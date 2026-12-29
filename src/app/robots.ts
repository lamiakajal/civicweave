import type { MetadataRoute } from "next";
import { siteUrl } from "@/config/site";

// Robots rules reduce crawling only. Private pages must also send a noindex
// directive (added together with the authenticated routes).
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/dashboard", "/admin", "/manager", "/tasks", "/reports", "/report/", "/issues", "/settings"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}

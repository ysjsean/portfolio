import type { MetadataRoute } from "next";
import { origin, indexable } from "@/lib/seo";
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", disallow: indexable ? ["/admin", "/api/"] : "/" },
    sitemap: indexable ? origin + "/sitemap.xml" : undefined,
  };
}

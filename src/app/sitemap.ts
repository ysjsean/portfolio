import type { MetadataRoute } from "next";
import { origin } from "@/lib/seo";
import { entries } from "@/lib/public";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!origin) return [];
  return [
    "/",
    "/projects",
    "/about",
    "/volunteering",
    "/contact",
    ...(await entries("project")).map((e) => "/projects/" + e.slug),
  ].map((path) => ({ url: origin + path }));
}

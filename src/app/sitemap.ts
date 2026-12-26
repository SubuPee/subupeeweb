import type { MetadataRoute } from "next";
import { industries } from "@/data/industries";
import { config, services } from "@/data/siteData";

export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, priority: number) => ({ url: `${config.siteUrl}${path}`, changeFrequency: "monthly" as const, priority });
  return [page("/", 1), page("/services", 0.8), page("/about", 0.7), ...services.map((s) => page(`/services/${s.slug}`, 0.7)), page("/industries", 0.7), ...industries.map((x) => page(`/industries/${x.slug}`, 0.7)), page("/careers", 0.3), page("/privacy", 0.2), page("/terms", 0.2)];
}

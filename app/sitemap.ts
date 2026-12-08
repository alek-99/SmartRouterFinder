import type { MetadataRoute } from "next";
import { publicEnv } from "@/lib/env";
import { getPublicDestinations } from "@/lib/data/public";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = publicEnv.appUrl.replace(/\/$/, "");
  const destinations = await getPublicDestinations();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, changeFrequency: "daily", priority: 1.0 },
    { url: `${baseUrl}/wisata`, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/route`, changeFrequency: "weekly", priority: 0.9 },
  ];

  const dynamicRoutes: MetadataRoute.Sitemap = destinations.map((d) => ({
    url: `${baseUrl}/wisata/${d.slug}`,
    lastModified: new Date(d.updated_at || d.created_at),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...dynamicRoutes];
}

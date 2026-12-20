import type { MetadataRoute } from "next";
import { getAllPublishedVideoSlugs } from "@/lib/videos";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://dashenwave.com").replace(/\/+$/, "");

  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/home",
    "/videos",
    "/search",
    "/favorites",
    "/premium",
    "/contact",
    "/rights",
    "/category/music-videos",
    "/category/ethiopian-traditional",
    "/category/lyric-videos",
    "/category/visualizers",
    "/category/animation",
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    changeFrequency: path === "" || path === "/videos" || path === "/home" ? "daily" : "weekly",
    priority: path === "" ? 1 : path === "/videos" || path === "/home" ? 0.9 : 0.6,
  }));

  let videoRoutes: MetadataRoute.Sitemap = [];
  try {
    const videos = await getAllPublishedVideoSlugs();
    videoRoutes = videos.map((v) => ({
      url: `${baseUrl}/watch/${v.slug}`,
      lastModified: v.updatedAt,
      changeFrequency: "weekly",
      priority: 0.8,
    }));
  } catch {
    // Allow build to succeed even if DB is temporarily unreachable.
  }

  return [...staticRoutes, ...videoRoutes];
}

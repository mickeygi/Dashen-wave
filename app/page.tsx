import LandingClient from "@/components/LandingClient";
import { getCategoryCounts, getFeaturedVideo, getLatestVideos } from "@/lib/videos";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const [featuredVideo, latestVideos, categoryCounts] = await Promise.all([
    getFeaturedVideo(),
    getLatestVideos(4),
    getCategoryCounts(),
  ]);

  return (
    <LandingClient
      featuredVideo={featuredVideo}
      latestVideos={latestVideos}
      categoryCounts={categoryCounts}
    />
  );
}

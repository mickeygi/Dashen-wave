import HomeClient from "@/components/HomeClient";
import { getCategoryCounts, getFeaturedVideo, getLatestVideos } from "@/lib/videos";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Home — Watch & Discover",
  description: "Explore featured music videos, latest YouTube releases, moods, and video channels on Dashen Wave.",
};

export default async function HomeHub() {
  const [featuredVideo, latestVideos, categoryCounts] = await Promise.all([
    getFeaturedVideo(),
    getLatestVideos(8),
    getCategoryCounts(),
  ]);

  return (
    <HomeClient
      featuredVideo={featuredVideo}
      latestVideos={latestVideos}
      categoryCounts={categoryCounts}
    />
  );
}

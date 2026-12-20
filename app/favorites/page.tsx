import FavoritesClient from "@/components/FavoritesClient";
import { getAllPublishedVideos } from "@/lib/videos";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Favorites",
  description: "Your saved Dashen Wave YouTube videos on this device.",
};

export default async function FavoritesPage() {
  const videos = await getAllPublishedVideos();
  return <FavoritesClient videos={videos} />;
}

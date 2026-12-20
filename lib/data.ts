export type Category = {
  slug: string;
  dbCategory: string;
  name: string;
  desc: string;
};

export const YOUTUBE_CHANNEL_URL =
  process.env.NEXT_PUBLIC_YOUTUBE_CHANNEL_URL || "https://www.youtube.com/@dashenwave";
export const YOUTUBE_SUBSCRIBE_URL = `${YOUTUBE_CHANNEL_URL}?sub_confirmation=1`;

// All categories are backed directly by YouTube videos stored in Prisma (managed via /admin).
export const categories: Category[] = [
  {
    slug: "music-videos",
    dbCategory: "Music Video",
    name: "Music Videos",
    desc: "Official YouTube music videos, live performances, and classic sessions.",
  },
  {
    slug: "ethiopian-traditional",
    dbCategory: "Traditional/Cultural",
    name: "Ethiopian & Cultural",
    desc: "Traditional Ethiopian sounds, iconic instruments, and cultural visual stories.",
  },
  {
    slug: "lyric-videos",
    dbCategory: "Lyric Video",
    name: "Lyric Videos",
    desc: "Synced lyric releases and highland storytelling videos.",
  },
  {
    slug: "visualizers",
    dbCategory: "Visualizer",
    name: "Visualizers",
    desc: "Atmospheric visualizers, ambient moods, and long focus sessions.",
  },
  {
    slug: "animation",
    dbCategory: "Animation",
    name: "Animation",
    desc: "Animated music visuals, short films, and creative stories.",
  },
];

const LEGACY_CATEGORY_ALIASES: Record<string, string> = {
  "ai-music": "visualizers",
  collections: "lyric-videos",
  "traditional-cultural": "ethiopian-traditional",
};

export function findCategoryBySlug(slug: string): Category | undefined {
  const normalized = LEGACY_CATEGORY_ALIASES[slug] ?? slug;
  return categories.find((c) => c.slug === normalized);
}

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { getThumbnailUrl, slugify } from "../lib/youtube";

const prisma = new PrismaClient();

const seedVideos = [
  {
    youtubeId: "M5QY2_8704o",
    title: "Wave Theory: Visualizer",
    description:
      "Immersive ambient electronic session with atmospheric visuals. Replace this placeholder video from the Admin Console with your own YouTube upload.",
    channelName: "Dashen Wave Studio",
    category: "Visualizer",
    genre: "Electronic",
    mood: "focus",
    language: "en",
    tags: "visualizer,ambient,focus,electronic",
    featured: true,
    published: true,
    sortOrder: 0,
    license: "MY_OWN",
  },
  {
    youtubeId: "lTRiuFIWV54",
    title: "Simien Sunrise: Lyric Video",
    description:
      "Warm calm session inspired by the Ethiopian highlands. Ideal for reading, reflection, and late-night listening.",
    channelName: "Dashen Wave Studio",
    category: "Lyric Video",
    genre: "Ethio-jazz",
    mood: "calm",
    language: "en",
    tags: "ethio-jazz,calm,study,highlands",
    featured: false,
    published: true,
    sortOrder: 1,
    license: "MY_OWN",
  },
  {
    youtubeId: "4xDzrJKXOOY",
    title: "Addis Night Drive: Neon Session",
    description:
      "Late-night rhythmic session streamed directly from YouTube via privacy-enhanced embedding.",
    channelName: "Dashen Wave Studio",
    category: "Music Video",
    genre: "Electronic",
    mood: "party",
    language: "en",
    tags: "synth,night-drive,music-video,addis",
    featured: false,
    published: true,
    sortOrder: 2,
    license: "MY_OWN",
  },
  {
    youtubeId: "jfKfPfyJRdk",
    title: "Highland Study Session Vol. 1",
    description:
      "Long-play instrumental stream for deep focus, work, and relaxation. Hosted on YouTube.",
    channelName: "Dashen Wave Studio",
    category: "Traditional/Cultural",
    genre: "Lo-fi",
    mood: "focus",
    language: "en",
    tags: "study,lofi,focus,long-mix",
    featured: false,
    published: true,
    sortOrder: 3,
    license: "MY_OWN",
  },
];

async function main() {
  const adminEmail = (process.env.ADMIN_EMAIL || "dashenwave@gmail.com").trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "ChangeMe123!";
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      role: "ADMIN",
      passwordHash,
      mustChangePassword: false,
      tempPasswordExpiresAt: null,
    },
    create: {
      email: adminEmail,
      name: "Dashen Wave Admin",
      role: "ADMIN",
      passwordHash,
      mustChangePassword: false,
      tempPasswordExpiresAt: null,
      locale: "en",
    },
  });
  console.log(`Admin user ready: ${admin.email} (role: ${admin.role})`);

  for (const v of seedVideos) {
    const slug = slugify(v.title, v.youtubeId);
    const thumbnailUrl = getThumbnailUrl(v.youtubeId);
    await prisma.video.upsert({
      where: { youtubeId: v.youtubeId },
      update: {},
      create: {
        youtubeId: v.youtubeId,
        slug,
        title: v.title,
        description: v.description,
        channelName: v.channelName,
        thumbnailUrl,
        category: v.category,
        genre: v.genre,
        mood: v.mood,
        language: v.language,
        tags: v.tags,
        featured: v.featured,
        published: v.published,
        sortOrder: v.sortOrder,
        license: v.license,
      },
    });
  }
  console.log(`Seeded ${seedVideos.length} videos.`);
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

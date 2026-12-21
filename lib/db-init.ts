import bcrypt from "bcryptjs";
import { db } from "./db";

const REQUIRED_TABLES = [
  "User",
  "Creator",
  "Category",
  "Media",
  "Video",
  "Favorite",
  "Playlist",
  "PlaylistItem",
  "Report",
];

// Idempotent SQLite DDL matching prisma/schema.prisma and both migrations combined.
const INIT_STATEMENTS: string[] = [
  `CREATE TABLE IF NOT EXISTS "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "passwordHash" TEXT,
    "mustChangePassword" BOOLEAN NOT NULL DEFAULT false,
    "tempPasswordExpiresAt" DATETIME,
    "role" TEXT NOT NULL DEFAULT 'VIEWER',
    "locale" TEXT NOT NULL DEFAULT 'en',
    "premium" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS "Creator" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "bio" TEXT,
    CONSTRAINT "Creator_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS "Category" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "Media" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "creatorId" TEXT,
    "mediaUrl" TEXT NOT NULL,
    "thumbnailUrl" TEXT,
    "lyrics" TEXT,
    "genre" TEXT,
    "mood" TEXT,
    "decade" TEXT,
    "language" TEXT,
    "isAi" BOOLEAN NOT NULL DEFAULT false,
    "aiTools" TEXT,
    "isPremium" BOOLEAN NOT NULL DEFAULT false,
    "isDownloadable" BOOLEAN NOT NULL DEFAULT false,
    "license" TEXT NOT NULL DEFAULT 'UNVERIFIED',
    "licensor" TEXT,
    "proofUrl" TEXT,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Media_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Media_creatorId_fkey" FOREIGN KEY ("creatorId") REFERENCES "Creator" ("id") ON DELETE SET NULL ON UPDATE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS "Video" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "youtubeId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "channelName" TEXT NOT NULL DEFAULT '',
    "thumbnailUrl" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'Music Video',
    "genre" TEXT NOT NULL DEFAULT '',
    "mood" TEXT NOT NULL DEFAULT '',
    "language" TEXT NOT NULL DEFAULT 'en',
    "tags" TEXT NOT NULL DEFAULT '',
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "publishedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "siteViews" INTEGER NOT NULL DEFAULT 0,
    "license" TEXT NOT NULL DEFAULT 'MY_OWN',
    "embedWarning" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "Favorite" (
    "userId" TEXT NOT NULL,
    "mediaId" TEXT NOT NULL,
    PRIMARY KEY ("userId", "mediaId"),
    CONSTRAINT "Favorite_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Favorite_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "Media" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS "Playlist" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    CONSTRAINT "Playlist_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS "PlaylistItem" (
    "playlistId" TEXT NOT NULL,
    "mediaId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    PRIMARY KEY ("playlistId", "mediaId"),
    CONSTRAINT "PlaylistItem_playlistId_fkey" FOREIGN KEY ("playlistId") REFERENCES "Playlist" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "PlaylistItem_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "Media" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS "Report" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "mediaId" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "contact" TEXT,
    "status" TEXT NOT NULL DEFAULT 'open',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Report_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "Media" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "User_email_key" ON "User"("email")`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "Creator_userId_key" ON "Creator"("userId")`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "Category_slug_key" ON "Category"("slug")`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "Video_youtubeId_key" ON "Video"("youtubeId")`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "Video_slug_key" ON "Video"("slug")`,
  `CREATE INDEX IF NOT EXISTS "Video_published_sortOrder_publishedAt_idx" ON "Video"("published", "sortOrder", "publishedAt")`,
  `CREATE INDEX IF NOT EXISTS "Video_category_idx" ON "Video"("category")`,
  `CREATE INDEX IF NOT EXISTS "Video_featured_idx" ON "Video"("featured")`,
];

type DbInitState = {
  ready: boolean;
  promise?: Promise<void>;
};

const globalForDbInit = globalThis as unknown as {
  __dashenwaveDbInit?: DbInitState;
};

function getState(): DbInitState {
  if (!globalForDbInit.__dashenwaveDbInit) {
    globalForDbInit.__dashenwaveDbInit = { ready: false };
  }
  return globalForDbInit.__dashenwaveDbInit;
}

async function initializeDatabase(): Promise<void> {
  const existingTables = await db.$queryRawUnsafe<Array<{ name: string }>>(
    `SELECT name FROM sqlite_master WHERE type='table' AND name IN ('User','Creator','Category','Media','Video','Favorite','Playlist','PlaylistItem','Report')`
  );
  const existingSet = new Set(existingTables.map((row) => row.name));
  const missingAny = REQUIRED_TABLES.some((name) => !existingSet.has(name));

  if (missingAny) {
    for (const stmt of INIT_STATEMENTS) {
      await db.$executeRawUnsafe(stmt);
    }
  }

  // Ensure password-reset columns exist on pre-existing User tables.
  const userCols = await db.$queryRawUnsafe<Array<{ name: string }>>(
    `PRAGMA table_info("User")`
  );
  const colNames = new Set(userCols.map((col) => col.name));
  if (!colNames.has("mustChangePassword")) {
    await db.$executeRawUnsafe(
      `ALTER TABLE "User" ADD COLUMN "mustChangePassword" BOOLEAN NOT NULL DEFAULT false`
    );
  }
  if (!colNames.has("tempPasswordExpiresAt")) {
    await db.$executeRawUnsafe(
      `ALTER TABLE "User" ADD COLUMN "tempPasswordExpiresAt" DATETIME`
    );
  }

  // Bootstrap initial admin account only if missing; never overwrite an existing password.
  const email = (process.env.ADMIN_EMAIL || "dashenwave@gmail.com").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "ChangeMe123!";
  const existingAdmin = await db.user.findUnique({ where: { email } });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(password, 10);
    await db.user.create({
      data: {
        email,
        name: "Dashen Wave Admin",
        role: "ADMIN",
        passwordHash,
        mustChangePassword: false,
        locale: "en",
      },
    });
  } else if (existingAdmin.role !== "ADMIN") {
    await db.user.update({
      where: { email },
      data: { role: "ADMIN" },
    });
  }
}

/**
 * Ensures the SQLite schema and initial admin account exist at runtime.
 * Safe and idempotent across concurrent cold-start calls (runs once per server process).
 */
export async function ensureDatabaseReady(): Promise<void> {
  const state = getState();
  if (state.ready) return;

  if (!state.promise) {
    state.promise = initializeDatabase()
      .then(() => {
        state.ready = true;
      })
      .catch((err) => {
        state.promise = undefined;
        throw err;
      });
  }

  await state.promise;
}

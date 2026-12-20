/**
 * Future YouTube Data API v3 integration scaffold.
 *
 * When YOUTUBE_API_KEY and YOUTUBE_CHANNEL_ID are configured in .env,
 * implement these functions to auto-import new uploads from the channel
 * and sync official YouTube view counts without changing any UI components.
 */

export interface YouTubeChannelSyncConfig {
  apiKey: string;
  channelId: string;
  defaultCategory: string;
  defaultLicense: string;
  autoPublish: boolean;
}

export interface SyncResult {
  configured: boolean;
  imported: number;
  updatedViews: number;
  message: string;
}

export function getSyncConfig(): YouTubeChannelSyncConfig | null {
  const apiKey = process.env.YOUTUBE_API_KEY?.trim();
  const channelId = process.env.YOUTUBE_CHANNEL_ID?.trim();
  if (!apiKey || !channelId) return null;

  return {
    apiKey,
    channelId,
    defaultCategory: "Music Video",
    defaultLicense: "MY_OWN",
    autoPublish: false, // Safer default: import as drafts for admin review
  };
}

export async function syncChannelUploads(): Promise<SyncResult> {
  const config = getSyncConfig();
  if (!config) {
    return {
      configured: false,
      imported: 0,
      updatedViews: 0,
      message: "Set YOUTUBE_API_KEY and YOUTUBE_CHANNEL_ID to enable automatic channel import.",
    };
  }

  // TODO: Call YouTube Data API v3 channels.list (uploads playlist) -> playlistItems.list
  // and upsert new videos into Prisma using lib/youtube.ts helpers.
  return {
    configured: true,
    imported: 0,
    updatedViews: 0,
    message: "YouTube Data API sync hook is ready to implement.",
  };
}

export async function refreshYouTubeViewCounts(): Promise<SyncResult> {
  const config = getSyncConfig();
  if (!config) {
    return {
      configured: false,
      imported: 0,
      updatedViews: 0,
      message: "Set YOUTUBE_API_KEY to sync official YouTube view counts.",
    };
  }

  // TODO: Batch-call YouTube Data API v3 videos.list?part=statistics&id=...
  return {
    configured: true,
    imported: 0,
    updatedViews: 0,
    message: "YouTube view count sync hook is ready to implement.",
  };
}

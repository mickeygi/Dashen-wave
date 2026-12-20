// Static English copy map (language preference switcher removed).
const dict = {
  home: "Home",
  aiMusic: "Originals",
  cultural: "Cultural",
  videos: "Videos",
  search: "Search",
  favorites: "Favorites",
  premium: "Premium",
  admin: "Admin",
  heroBadge: "Ethiopian Highlands × Modern Sound",
  heroTitle1: "Music from the highlands,",
  heroTitle2: "made to inspire.",
  heroSub:
    "Dashen Wave is an atmospheric streaming studio blending Ethiopian musical heritage with modern soundscapes—crafted for deep focus, calm nights, and cultural discovery.",
  ctaLaunch: "Explore Videos",
  ctaExplore: "Explore Cultural Sounds",
  statYouTube: "Music & Visuals",
  statQenet: "Pentatonic Modes",
  statFree: "Free",
  statFreeSub: "Instant Streaming",
  previewEyebrow: "Featured Releases",
  previewTitle: "Watch official YouTube videos",
  previewSub:
    "Explore featured music videos, lyric releases, visualizers, and cultural sessions.",
  openLibrary: "Open full library →",
  qenetEyebrow: "Musical Heritage",
  qenetTitle: "Inspired by the four Ethiopian Qenet modes",
  qenetSub:
    "Our studio compositions draw from Ethiopia's iconic pentatonic scales—blending acoustic warmth with modern electronic space.",
  pipelineEyebrow: "The Studio Pipeline",
  pipelineTitle: "From highland inspiration to your speakers",
  channelsEyebrow: "Curated Spaces",
  channelsTitle: "Explore every channel",
  watchVis: "Watch visualizers →",
  tiersEyebrow: "Membership",
  tiersTitle: "Stream free, or unlock lossless studio mixes",
  finaleEyebrow: "Ready to listen?",
  finaleTitlePrefix: "Step into the",
  finaleTitleSuffix: "soundscape.",
  finaleSub:
    "Open the streaming hub to browse moods, watch visualizers, and save your favorites.",
  enterHome: "Enter Dashen Wave Home →",
  rightsLink: "Copyright & Licensing",
  hubEyebrow: "Video Hub",
  hubTitle: "Watch & Discover",
  hubSub:
    "Explore featured music videos, latest YouTube releases, and cultural visual stories.",
  moodsTitle: "Tune by mood",
  allTracksTitle: "All Tracks",
  channelsHubTitle: "Channels",
  visHubTitle: "Visualizers & Lyric Videos",
} as const;

export type DictKey = keyof typeof dict;

export const useLang = () => ({
  t: (k: DictKey): string => dict[k],
});

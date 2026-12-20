import { z } from "zod";
import { sanitizeTags, sanitizeText } from "./youtube";

export const VIDEO_CATEGORIES = [
  "Music Video",
  "Lyric Video",
  "Visualizer",
  "Animation",
  "Traditional/Cultural",
] as const;

export type VideoCategory = (typeof VIDEO_CATEGORIES)[number];

export const VIDEO_LICENSES = [
  { value: "ORIGINAL_STUDIO", label: "Original Studio" },
  { value: "MY_OWN", label: "My Own" },
  { value: "LICENSED", label: "Licensed" },
  { value: "PERMISSION_GRANTED", label: "Permission Granted" },
  { value: "UNVERIFIED", label: "Unverified" },
] as const;

export type VideoLicense = (typeof VIDEO_LICENSES)[number]["value"];

const licenseValues = [
  "ORIGINAL_STUDIO",
  "MY_OWN",
  "LICENSED",
  "PERMISSION_GRANTED",
  "UNVERIFIED",
] as const;

export function getLicenseLabel(value: string): string {
  return VIDEO_LICENSES.find((l) => l.value === value)?.label ?? value;
}

export const oembedRequestSchema = z.object({
  url: z.string().trim().min(1, "Please paste a YouTube link.").max(500),
});

export const createVideoSchema = z.object({
  url: z.string().trim().min(1, "Please paste a YouTube link.").max(500),
  title: z
    .string()
    .trim()
    .min(1, "Title is required.")
    .max(180)
    .transform((v) => sanitizeText(v, 180)),
  description: z
    .string()
    .max(2000)
    .optional()
    .default("")
    .transform((v) => sanitizeText(v, 2000)),
  channelName: z
    .string()
    .max(120)
    .optional()
    .default("")
    .transform((v) => sanitizeText(v, 120)),
  thumbnailUrl: z
    .string()
    .trim()
    .optional()
    .refine(
      (v) => !v || v.startsWith("https://i.ytimg.com/") || v.startsWith("https://img.youtube.com/"),
      "Thumbnail URL must be a valid HTTPS YouTube thumbnail."
    ),
  category: z.enum(VIDEO_CATEGORIES).default("Music Video"),
  genre: z
    .string()
    .max(80)
    .optional()
    .default("")
    .transform((v) => sanitizeText(v, 80)),
  mood: z
    .string()
    .max(80)
    .optional()
    .default("")
    .transform((v) => sanitizeText(v, 80)),
  language: z
    .string()
    .max(16)
    .optional()
    .default("en")
    .transform((v) => sanitizeText(v, 16) || "en"),
  tags: z
    .string()
    .max(400)
    .optional()
    .default("")
    .transform((v) => sanitizeTags(v)),
  featured: z.boolean().optional().default(false),
  published: z.boolean().optional().default(true),
  publishedAt: z.string().optional(),
  license: z.enum(licenseValues).default("MY_OWN"),
  embedWarning: z
    .string()
    .max(400)
    .nullable()
    .optional()
    .transform((v) => (v ? sanitizeText(v, 400) : null)),
});

export const updateVideoSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1)
    .max(180)
    .transform((v) => sanitizeText(v, 180))
    .optional(),
  description: z
    .string()
    .max(2000)
    .transform((v) => sanitizeText(v, 2000))
    .optional(),
  channelName: z
    .string()
    .max(120)
    .transform((v) => sanitizeText(v, 120))
    .optional(),
  category: z.enum(VIDEO_CATEGORIES).optional(),
  genre: z
    .string()
    .max(80)
    .transform((v) => sanitizeText(v, 80))
    .optional(),
  mood: z
    .string()
    .max(80)
    .transform((v) => sanitizeText(v, 80))
    .optional(),
  language: z
    .string()
    .max(16)
    .transform((v) => sanitizeText(v, 16) || "en")
    .optional(),
  tags: z
    .string()
    .max(400)
    .transform((v) => sanitizeTags(v))
    .optional(),
  featured: z.boolean().optional(),
  published: z.boolean().optional(),
  publishedAt: z.string().optional(),
  license: z.enum(licenseValues).optional(),
  direction: z.enum(["up", "down"]).optional(),
});

export const bulkImportSchema = z.object({
  urls: z.string().trim().min(1, "Paste at least one YouTube link.").max(15000),
  category: z.enum(VIDEO_CATEGORIES).default("Music Video"),
  license: z.enum(licenseValues).default("MY_OWN"),
  published: z.boolean().optional().default(true),
  language: z
    .string()
    .max(16)
    .optional()
    .default("en")
    .transform((v) => sanitizeText(v, 16) || "en"),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(200),
  password: z.string().min(1, "Password is required.").max(200),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(200),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required.").max(200),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters.")
      .max(128)
      .regex(/[A-Za-z]/, "Include at least one letter.")
      .regex(/[0-9]/, "Include at least one number."),
    confirmPassword: z.string().min(1, "Please confirm your new password."),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "New password and confirmation do not match.",
    path: ["confirmPassword"],
  })
  .refine((d) => d.newPassword !== d.currentPassword, {
    message: "New password must be different from your current password.",
    path: ["newPassword"],
  });

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name.")
    .max(100)
    .transform((v) => sanitizeText(v, 100)),
  email: z.string().trim().email("Please enter a valid email address.").max(200),
  subject: z
    .string()
    .trim()
    .min(2, "Please enter a subject.")
    .max(160)
    .transform((v) => sanitizeText(v, 160)),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters.")
    .max(3000)
    .transform((v) => sanitizeText(v, 3000)),
  website: z.string().max(200).optional().default(""),
});

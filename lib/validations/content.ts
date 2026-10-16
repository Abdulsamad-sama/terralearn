import { z } from 'zod';
import type { Prisma } from '@prisma/client';

/** Safe JSON value schema matching Prisma.InputJsonValue */
const jsonValueSchema = z.custom<Prisma.InputJsonValue>();

// ─── Reusable primitives ─────────────────────────────────────────────────────

import { slugField, isReservedSlug, RESERVED_SLUGS } from './slug';
export { slugField, isReservedSlug, RESERVED_SLUGS };

/** Optional URL — coerces empty string to null, validates if present. */
const optionalUrl = z
  .string()
  .max(2048)
  .url('Must be a valid URL (start with https://)')
  .optional()
  .nullable()
  .or(z.literal('').transform(() => null));

/** Optional string that coerces empty/whitespace to null. */
const optionalText = z
  .string()
  .max(100_000)
  .optional()
  .nullable()
  .transform((v) => (v?.trim() === '' ? null : v ?? null));

/** Short optional text (titles, labels). */
const shortOptionalText = z
  .string()
  .max(255)
  .optional()
  .nullable()
  .transform((v) => (v?.trim() === '' ? null : v ?? null));

// ─── Content ─────────────────────────────────────────────────────────────────

export const contentSchema = z.object({
  type: z.enum(['VIDEO', 'ARTICLE']).default('VIDEO'),
  title: z.string().min(1, 'Title is required').max(255).trim(),
  slug: slugField,
  excerpt: z.string().max(500, 'Excerpt should be under 500 characters').optional().nullable()
    .transform((v) => (v?.trim() === '' ? null : v ?? null)),
  description: optionalText,
  articleFormat: z.enum(['EXPLAINER', 'HOW_TO', 'GUIDE', 'STORY', 'NEWS']).optional().nullable(),
  body: jsonValueSchema.optional().nullable(),
  coverMediaId: z.string().optional().nullable(),
  authorId: z.string().optional().nullable(),
  transcript: optionalText,
  captionsUrl: optionalUrl,
  ageMin: z.number().int().min(0).max(100).optional().nullable(),
  ageMax: z.number().int().min(0).max(100).optional().nullable(),
  status: z.enum(['DRAFT', 'READY_FOR_REVIEW', 'CHANGES_REQUESTED', 'PUBLISHED', 'ARCHIVED']).default('DRAFT'),
  featured: z.boolean().default(false),
  seoTitle: z.string().max(60, 'SEO title should be under 60 characters').optional().nullable()
    .transform((v) => (v?.trim() === '' ? null : v ?? null)),
  seoDescription: z.string().max(160, 'SEO description should be under 160 characters').optional().nullable()
    .transform((v) => (v?.trim() === '' ? null : v ?? null)),
  topicIds: z.array(z.string()).optional(),
}).refine(
  (d) => d.ageMin == null || d.ageMax == null || d.ageMax >= d.ageMin,
  { message: 'Max age must be greater than or equal to min age', path: ['ageMax'] }
);

export type ContentInput = z.infer<typeof contentSchema>;

// ─── Topic ───────────────────────────────────────────────────────────────────

export const topicSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100).trim(),
  slug: slugField,
  description: optionalText,
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  coverMediaId: z.string().optional().nullable(),
});

export type TopicInput = z.infer<typeof topicSchema>;

/** Schema for syncing video assignments to a topic (array of { contentId, sortOrder }). */
export const topicVideoAssignmentSchema = z.array(
  z.object({
    contentId: z.string().min(1),
    sortOrder: z.number().int().min(0),
  })
);

export type TopicVideoAssignment = z.infer<typeof topicVideoAssignmentSchema>;

// ─── Team Member ─────────────────────────────────────────────────────────────

export const teamMemberSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255).trim(),
  userId: z.string().optional().nullable(),
  roleTitle: shortOptionalText,
  bio: z.string().max(2000, 'Bio should be under 2000 characters').optional().nullable()
    .transform((v) => (v?.trim() === '' ? null : v ?? null)),
  photoUrl: optionalUrl,
  socialUrl: optionalUrl,
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  published: z.boolean().default(false),
});

export type TeamMemberInput = z.infer<typeof teamMemberSchema>;

// ─── Page ────────────────────────────────────────────────────────────────────

export const pageSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255).trim(),
  slug: slugField,
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).default('DRAFT'),
  sections: jsonValueSchema.optional().nullable(),
  body: z.string().max(100_000).optional().nullable()
    .transform((v) => (v?.trim() === '' ? null : v ?? null)),
  seoTitle: z.string().max(60, 'SEO title should be under 60 characters').optional().nullable()
    .transform((v) => (v?.trim() === '' ? null : v ?? null)),
  seoDescription: z.string().max(160, 'SEO description should be under 160 characters').optional().nullable()
    .transform((v) => (v?.trim() === '' ? null : v ?? null)),
  published: z.boolean().default(false),
});

export type PageInput = z.infer<typeof pageSchema>;

export const programSchema = z
  .object({
    title: z.string().min(1, 'Title is required').max(255).trim(),
    slug: slugField,
    type: z.enum(['COURSE', 'EVENT', 'CAMPAIGN', 'ANNOUNCEMENT'], { message: 'Invalid type' }).default('COURSE'),
    description: optionalText,
    targetAudience: shortOptionalText,
    launchText: shortOptionalText,
    startsAt: z.coerce.date().optional().nullable(),
    endsAt: z.coerce.date().optional().nullable(),
    ctaUrl: z
      .string()
      .max(2048)
      .url('Must be a valid URL')
      .startsWith('https://', 'CTA URL must use HTTPS')
      .optional()
      .nullable()
      .or(z.literal('').transform(() => null)),
    ctaLabel: shortOptionalText,
    flyerMediaId: z.string().optional().nullable(),
    imageUrl: optionalUrl,
    published: z.boolean().default(false),
  })
  .refine(
    (d) => !d.startsAt || !d.endsAt || d.endsAt >= d.startsAt,
    { message: 'End date must be on or after start date', path: ['endsAt'] }
  );

export type ProgramInput = z.infer<typeof programSchema>;

// ─── Settings ────────────────────────────────────────────────────────────────

export const ALLOWED_SETTING_KEYS = [
  'siteName',
  'defaultSeoTitle',
  'defaultSeoDesc',
  'logoUrl',
  'supportEmail',
  'systemEmail',
  'adminNotificationEmail',
  'requireApprovalForPublish',
  'enableMuxUploads',
] as const;

export type AllowedSettingKey = typeof ALLOWED_SETTING_KEYS[number];

export const settingsSchema = z.object({
  siteName: z.string().min(1).max(100).trim().optional(),
  defaultSeoTitle: z.string().max(60).trim().optional(),
  defaultSeoDesc: z.string().max(160).trim().optional(),
  logoUrl: z.string().max(2048).optional(),
  supportEmail: z.string().email('Must be a valid email').optional(),
  systemEmail: z.string().email('Must be a valid email').optional(),
  adminNotificationEmail: z.string().email('Must be a valid email').optional(),
  requireApprovalForPublish: z.string().optional(),
  enableMuxUploads: z.string().optional(),
});

export type SettingsInput = z.infer<typeof settingsSchema>;

import { z } from 'zod';

// ─── Reusable primitives ─────────────────────────────────────────────────────

/** URL slug: lowercase letters, digits, and hyphens only. */
const slugField = z
  .string()
  .min(1, 'Slug is required')
  .max(255)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase letters, numbers, and hyphens only (e.g. my-story)');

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
  .max(10_000)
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
  title: z.string().min(1, 'Title is required').max(255).trim(),
  slug: slugField,
  excerpt: z.string().max(500, 'Excerpt should be under 500 characters').optional().nullable()
    .transform((v) => (v?.trim() === '' ? null : v ?? null)),
  description: optionalText,
  thumbnailUrl: optionalUrl,
  videoUrl: optionalUrl,
  transcript: optionalText,
  captionsUrl: optionalUrl,
  durationSeconds: z.number().int().nonnegative().max(86_400, 'Duration cannot exceed 24 hours').optional().nullable(),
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
});

export type TopicInput = z.infer<typeof topicSchema>;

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
  body: z.string().max(100_000).optional().nullable()
    .transform((v) => (v?.trim() === '' ? null : v ?? null)),
  seoTitle: z.string().max(60, 'SEO title should be under 60 characters').optional().nullable()
    .transform((v) => (v?.trim() === '' ? null : v ?? null)),
  seoDescription: z.string().max(160, 'SEO description should be under 160 characters').optional().nullable()
    .transform((v) => (v?.trim() === '' ? null : v ?? null)),
  published: z.boolean().default(false),
});

export type PageInput = z.infer<typeof pageSchema>;

// ─── Program ─────────────────────────────────────────────────────────────────

const PROGRAM_STATUSES = ['COMING_SOON', 'OPEN', 'CLOSED'] as const;
const CURRENCIES = ['NGN', 'USD', 'EUR', 'GBP'] as const;

export const lessonSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1, 'Title is required').max(255).trim(),
  slug: slugField,
  description: optionalText,
  content: optionalText,
  videoUrl: optionalUrl,
  published: z.boolean().default(false),
  orderIndex: z.number().int().default(0),
});

export const programSchema = z.object({
  name: z.string().min(1, 'Program name is required').max(255).trim(),
  slug: slugField,
  type: z.enum(['COURSE', 'EVENT'], { message: 'Invalid type' }).default('COURSE'),
  description: optionalText,
  imageUrl: optionalUrl,
  status: z.enum(PROGRAM_STATUSES, { message: 'Invalid status value' }),
  price: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? null : Number(v)),
    z.number().nonnegative('Price cannot be negative').max(10_000_000).optional().nullable()
  ),
  currency: z.enum(CURRENCIES, { message: 'Invalid currency' }).optional().nullable(),
  lessons: z.array(lessonSchema).optional(),
});

export type ProgramInput = z.infer<typeof programSchema>;
export type LessonInput = z.infer<typeof lessonSchema>;

// ─── Settings ────────────────────────────────────────────────────────────────

/**
 * Allowlist of setting keys the CMS form may write.
 * Nothing outside this set can be upserted, even if someone crafts a request.
 */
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

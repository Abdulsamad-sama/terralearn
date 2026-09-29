import { z } from 'zod';

export const contentSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255),
  slug: z.string().min(1, 'Slug is required').max(255),
  excerpt: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  thumbnailUrl: z.string().url().optional().nullable(),
  videoUrl: z.string().url().optional().nullable(),
  transcript: z.string().optional().nullable(),
  captionsUrl: z.string().url().optional().nullable(),
  durationSeconds: z.number().int().nonnegative().optional().nullable(),
  ageMin: z.number().int().nonnegative().optional().nullable(),
  ageMax: z.number().int().nonnegative().optional().nullable(),
  status: z.enum(['DRAFT', 'READY_FOR_REVIEW', 'CHANGES_REQUESTED', 'PUBLISHED', 'ARCHIVED']).default('DRAFT'),
  featured: z.boolean().default(false),
  seoTitle: z.string().optional().nullable(),
  seoDescription: z.string().optional().nullable(),
  topicIds: z.array(z.string()).optional(),
});

export type ContentInput = z.infer<typeof contentSchema>;

export const topicSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255),
  slug: z.string().min(1, 'Slug is required').max(255),
  description: z.string().optional().nullable(),
});

export type TopicInput = z.infer<typeof topicSchema>;

export const teamMemberSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255),
  roleTitle: z.string().optional().nullable(),
  bio: z.string().optional().nullable(),
  photoUrl: z.string().url().optional().nullable(),
  socialUrl: z.string().url().optional().nullable(),
  sortOrder: z.number().int().default(0),
  published: z.boolean().default(false),
});

export type TeamMemberInput = z.infer<typeof teamMemberSchema>;

export const pageSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255),
  slug: z.string().min(1, 'Slug is required').max(255),
  body: z.string().optional().nullable(),
  seoTitle: z.string().optional().nullable(),
  seoDescription: z.string().optional().nullable(),
  published: z.boolean().default(false),
});

export type PageInput = z.infer<typeof pageSchema>;

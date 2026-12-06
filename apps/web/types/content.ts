import { ContentStatus } from '@prisma/client';

export interface Topic {
  id: string;
  name: string;
  slug: string;
  description: string | null;
}

export interface Content {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  description: string | null;
  thumbnailUrl: string | null;
  videoUrl: string | null;
  transcript: string | null;
  captionsUrl: string | null;
  durationSeconds: number | null;
  ageMin: number | null;
  ageMax: number | null;
  status: ContentStatus;
  publishedAt: Date | null;
  featured: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  topics?: Topic[];
  createdAt: Date;
  updatedAt: Date;
}

export interface TeamMember {
  id: string;
  name: string;
  roleTitle: string | null;
  bio: string | null;
  photoUrl: string | null;
  socialUrl: string | null;
  sortOrder: number;
  published: boolean;
}

export interface Page {
  id: string;
  slug: string;
  title: string;
  body: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  published: boolean;
}

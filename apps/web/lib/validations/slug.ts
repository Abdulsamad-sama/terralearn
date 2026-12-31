import { z } from "zod";

/**
 * Slugs reserved for public top-level routes, dynamic endpoints, and system paths.
 * These may NOT be used as content, category, or program slugs.
 */
export const RESERVED_SLUGS = [
  // Keep the legacy path reserved until the public route cutover is complete.
  "topics",
  "categories",
  "explore",
  "admin",
  "api",
  "login",
  "about",
  "impact",
  "schools-partners",
  "partners",
  "faqs",
  "pricing",
  "book-a-demo",
  "partner-with-us",
  "get-involved",
  "contact",
  "courses",
  "privacy",
  "terms",
  "home",
  "preview",
  "_next",
  "auth-error",
  "forgot-password",
  "reset-password",
  "verify-email",
  "sitemap.xml",
  "robots.txt",
] as const;

export type ReservedSlug = (typeof RESERVED_SLUGS)[number];

const RESERVED_SLUGS_SET = new Set<string>(RESERVED_SLUGS);

/**
 * Checks whether a given slug string collides with reserved system routes.
 */
export function isReservedSlug(slug: string): boolean {
  if (!slug) return false;
  return RESERVED_SLUGS_SET.has(slug.toLowerCase().trim());
}

/**
 * Converts any arbitrary text into a clean, URL-safe slug.
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Slug field schema: validates URL-safe kebab-case format and blocks reserved slugs.
 */
export const slugField = z
  .string()
  .min(1, "Slug is required")
  .max(255, "Slug cannot exceed 255 characters")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug must be lowercase letters, numbers, and hyphens only (e.g. my-story)"
  )
  .refine((slug) => !isReservedSlug(slug), {
    message: "This slug is reserved for system routes and cannot be used.",
  });

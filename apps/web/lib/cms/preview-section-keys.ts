import type {
  Announcement,
  Campaign,
  Course,
  Event,
  Faq,
  Logo,
  Media,
  Testimonial,
  Video,
} from "@/payload-types";

export interface PreviewSectionDataMap {
  videosByKey: Record<string, Video[]>;
  announcementsByKey: Record<string, Announcement[]>;
  programsByKey: Record<string, (Announcement | Event | Campaign | Course)[]>;
  faqByKey: Record<string, Faq[]>;
  testimonialsByKey: Record<string, Testimonial[]>;
  logosByKey: Record<string, Logo[]>;
  mediaById: Record<string, Media>;
  videoById: Record<string, Video>;
}

export const EMPTY_PREVIEW_SECTION_DATA: PreviewSectionDataMap = {
  videosByKey: {},
  announcementsByKey: {},
  programsByKey: {},
  faqByKey: {},
  testimonialsByKey: {},
  logosByKey: {},
  mediaById: {},
  videoById: {},
};

export function numericId(value: unknown): number | null {
  if (typeof value === "number" && Number.isSafeInteger(value)) return value;
  if (typeof value === "object" && value !== null && "id" in value) {
    const id = (value as { id?: unknown }).id;
    return typeof id === "number" && Number.isSafeInteger(id) ? id : null;
  }
  return null;
}

export function numericIds(values: unknown): number[] {
  if (!Array.isArray(values)) return [];
  return values.flatMap((v) => {
    const id = numericId(v);
    return id !== null ? [id] : [];
  });
}

export function videoRowQueryKey(section: {
  source?: string | null;
  category?: unknown;
  videos?: unknown;
  maxItems?: number | null;
}): string {
  const max = section.maxItems ?? 4;
  if (section.source === "selected") {
    return `selected:${numericIds(section.videos).join(",")}:${max}`;
  }
  return `category:${numericId(section.category) ?? "none"}:${max}`;
}

export function announcementsQueryKey(section: { maxItems?: number | null }): string {
  return `announcements:${section.maxItems ?? 3}`;
}

export function programsQueryKey(section: {
  programType?: string | null;
  selection?: string | null;
  items?: unknown;
  maxItems?: number | null;
}): string {
  const type = section.programType ?? "events";
  const max = section.maxItems ?? 3;
  if (section.selection === "selected") {
    const ids = Array.isArray(section.items)
      ? section.items.flatMap((item) => {
          if (typeof item !== "object" || item === null) return [];
          const id = numericId((item as { value?: unknown }).value);
          return id !== null ? [id] : [];
        })
      : [];
    return `selected:${type}:${ids.join(",")}:${max}`;
  }
  return `upcoming:${type}:${max}`;
}

export function faqQueryKey(section: {
  selection?: string | null;
  placement?: unknown;
  items?: unknown;
  maxItems?: number | null;
}): string {
  const max = section.maxItems ?? 8;
  if (section.selection === "selected") {
    return `selected:${numericIds(section.items).join(",")}:${max}`;
  }
  const placements = Array.isArray(section.placement) ? [...section.placement].sort().join(",") : "";
  return `placement:${placements}:${max}`;
}

export function testimonialsQueryKey(section: {
  selection?: string | null;
  items?: unknown;
  maxItems?: number | null;
}): string {
  const max = section.maxItems ?? 3;
  if (section.selection === "selected") {
    return `selected:${numericIds(section.items).join(",")}:${max}`;
  }
  return `all:${max}`;
}

export function logoStripQueryKey(section: {
  logos?: unknown;
  showAll?: boolean | null;
}): string {
  return `logos:${numericIds(section.logos).join(",")}:${Boolean(section.showAll)}`;
}


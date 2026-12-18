import { isReservedSlug } from "@/lib/validations/slug";

// "about" and "partners" are not here: they are designed pages
// (/admin → About Us, /admin → Schools & Organisations).
const MIGRATABLE_STATIC_PAGES = new Set([
  "impact", "get-involved", "contact", "privacy", "terms",
]);

export function validatePageSlugValue(value: unknown): true | string {
  if (typeof value !== "string" || !value.trim()) return "Slug is required.";
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) return "Use lowercase letters, numbers, and hyphens only.";
  if (isReservedSlug(value) && !MIGRATABLE_STATIC_PAGES.has(value)) return "This slug is reserved for a system route.";
  return true;
}

export function hasRenderablePageHeading(sections: unknown): boolean {
  if (!Array.isArray(sections)) return false;
  const heroes = sections.filter((section) =>
    typeof section === "object" && section !== null && !Array.isArray(section) && Reflect.get(section, "blockType") === "hero",
  );
  if (heroes.length > 1) return false;
  if (heroes.length === 1) {
    const heading = Reflect.get(heroes[0], "heading");
    return typeof heading === "string" && heading.trim().length > 0;
  }
  return sections.some((section) => {
    if (typeof section !== "object" || section === null || Array.isArray(section)) return false;
    const heading = Reflect.get(section, "heading") ?? Reflect.get(section, "title");
    return typeof heading === "string" && heading.trim().length > 0;
  });
}

export function uniqueCopySlug(base: string, existingSlugs: ReadonlySet<string>): string {
  if (!existingSlugs.has(base)) return base;
  let suffix = 1;
  let candidate = `${base}-copy`;
  while (existingSlugs.has(candidate)) {
    suffix += 1;
    candidate = `${base}-copy-${suffix}`;
  }
  return candidate;
}

export function pageRevalidationPaths(previousSlug: unknown, currentSlug?: unknown): string[] {
  return [...new Set([previousSlug, currentSlug].flatMap((slug) =>
    typeof slug === "string" && slug ? [`/${slug}`] : [],
  ))];
}

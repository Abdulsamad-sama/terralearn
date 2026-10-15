import { isReservedSlug } from "@/lib/validations/slug";

const MIGRATABLE_STATIC_PAGES = new Set([
  "about", "impact", "partners", "get-involved", "contact", "privacy", "terms",
]);

export function validatePageSlugValue(value: unknown): true | string {
  if (typeof value !== "string" || !value.trim()) return "Slug is required.";
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) return "Use lowercase letters, numbers, and hyphens only.";
  if (isReservedSlug(value) && !MIGRATABLE_STATIC_PAGES.has(value)) return "This slug is reserved for a system route.";
  return true;
}

export function hasRenderablePageHeading(sections: unknown): boolean {
  if (!Array.isArray(sections)) return false;
  return sections.some((section) => {
    if (typeof section !== "object" || section === null || Array.isArray(section)) return false;
    const type = Reflect.get(section, "blockType");
    if (type === "hero") return true;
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

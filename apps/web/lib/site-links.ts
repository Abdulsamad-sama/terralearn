/**
 * Links to pages on this website, shared by the CMS link fields
 * (Navigation, Footer, About Us) and the public header and footer.
 * Safe to import from both server and browser code.
 */

export type SiteLinkOption = { label: string; url: string };

/** Pages designed in code (they don't live in /admin → Pages). */
export const DESIGNED_PAGE_LINKS: readonly SiteLinkOption[] = [
  { label: "Home", url: "/" },
  { label: "Home: What we offer", url: "/#what-we-offer" },
  { label: "Home: FAQs", url: "/#faqs" },
  { label: "About Us", url: "/about" },
  { label: "Schools & Organisations", url: "/partners" },
  { label: "Schools & Organisations: For Schools", url: "/partners#for-schools" },
  { label: "Schools & Organisations: For Organisations", url: "/partners#for-organisations" },
  { label: "FAQs", url: "/faqs" },
  { label: "FAQs: For Parents", url: "/faqs#for-parents" },
  { label: "FAQs: Schools & Organisations", url: "/faqs#schools-organisations" },
  { label: "FAQs: Getting Started", url: "/faqs#getting-started" },
  { label: "Pricing", url: "/pricing" },
  { label: "Pricing: Reward & email", url: "/pricing#notify" },
  { label: "Book a Demo", url: "/book-a-demo" },
  { label: "Partner with Us", url: "/partner-with-us" },
  { label: "Learning Library", url: "/explore" },
  { label: "Courses", url: "/courses" },
];

/** Paths that always exist, plus folders whose sub-pages come from other collections. */
const DESIGNED_PATHS = new Set(["/", "/about", "/partners", "/faqs", "/pricing", "/book-a-demo", "/partner-with-us", "/explore", "/courses", "/admin", "/login"]);
const DESIGNED_PREFIXES = ["/explore/", "/categories/", "/courses/"];

/**
 * "#faqs" only works on the page that has that section. Stored links
 * are kept as typed; this points them at the homepage so they work
 * from every page.
 */
export function normalizeSiteLink(url: string): string {
  const trimmed = url.trim();
  return trimmed.startsWith("#") && trimmed.length > 1 ? `/${trimmed}` : trimmed;
}

/** The page part of an on-site link ("/about#team" → "/about"), or null for other websites, email and phone links. */
export function sitePathOf(url: string): string | null {
  const link = normalizeSiteLink(url);
  if (!link.startsWith("/") || link.startsWith("//")) return null;
  const path = link.split(/[?#]/)[0] ?? "/";
  return path.length > 1 ? path.replace(/\/+$/, "") || "/" : "/";
}

/** True when the path is a designed page; otherwise its single-segment slug must be an entry in Pages. */
export function isDesignedPath(path: string): boolean {
  return DESIGNED_PATHS.has(path) || DESIGNED_PREFIXES.some((prefix) => path.startsWith(prefix));
}

/** "/impact" → "impact"; anything deeper or empty → null. */
export function pageSlugOf(path: string): string | null {
  const match = /^\/([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(path);
  return match?.[1] ?? null;
}

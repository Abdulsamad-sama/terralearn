import type { PayloadRequest, TextFieldSingleValidation } from "payload";
import { isDesignedPath, pageSlugOf, sitePathOf } from "@/lib/site-links";

/**
 * The "Link" fields in Navigation, Footer and About Us: a "Choose a page"
 * list next to the box (components/admin/site-link-field.tsx), and a check
 * on Save that an on-site link points to a page that exists.
 * Only the admin screen changes; what is stored is still the link text,
 * so no migration is needed.
 */

export const SITE_LINK_HELP =
  "Choose a page from the list, or type https:// for another website.";

export const siteLinkFieldComponent = {
  Field: "@/components/admin/site-link-field#SiteLinkField",
} as const;

/** Format only: what a link may start with. */
export const validateLinkFormat: TextFieldSingleValidation = (value) => {
  const url = (value ?? "").trim();
  if (!url) return "Choose a page, or add a link such as https://…";
  if (/^(\/|#|https:\/\/|mailto:|tel:)/.test(url)) return true;
  return "Links must start with / (a page on this site), https:// (another website) or mailto: (an email address).";
};

/** Slugs of the entries in /admin → Pages, read once per request. */
const pageSlugCache = new WeakMap<PayloadRequest, Promise<Set<string> | null>>();

function existingPageSlugs(req: PayloadRequest): Promise<Set<string> | null> {
  let pending = pageSlugCache.get(req);
  if (!pending) {
    pending = req.payload
      .find({ collection: "pages", depth: 0, limit: 0, pagination: false, overrideAccess: true, req })
      .then((result) => new Set(result.docs.map((doc) => doc.slug)))
      // If Pages can't be read, don't block saving.
      .catch(() => null);
    pageSlugCache.set(req, pending);
  }
  return pending;
}

/** Format check, then: an on-site link must point to a designed page or an entry in Pages. */
export const validateSiteLink: TextFieldSingleValidation = async (value, args) => {
  const format = await validateLinkFormat(value, args);
  if (format !== true) return format;

  const path = sitePathOf(value ?? "");
  if (path === null || isDesignedPath(path)) return true;

  const req = args?.req;
  if (!req?.payload) return true;
  const slugs = await existingPageSlugs(req);
  const slug = pageSlugOf(path);
  if (slugs === null || (slug !== null && slugs.has(slug))) return true;
  return `There is no page at ${path} on this website. Choose a page from the list instead.`;
};

/** For links that may be left empty. */
export const validateOptionalSiteLink: TextFieldSingleValidation = (value, args) =>
  (value ?? "").trim() ? validateSiteLink(value, args) : true;

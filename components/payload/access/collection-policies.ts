import { revalidatePath } from "next/cache";
import { APIError, type Access, type CollectionAfterChangeHook, type CollectionAfterDeleteHook, type CollectionConfig, type GlobalConfig, type Where } from "payload";
import { can, canRequest, publishedOnly } from "@/components/payload/access/role-access";
import type { PermissionResource } from "@/components/payload/access/resources";
import { auditAfterChange, auditAfterDelete } from "@/components/payload/audit/write-audit";
import { publishGate } from "@/components/payload/access/publish-gate";
import { pageRevalidationPaths } from "@/components/payload/collections/page-validation";

const PRIVATE_SYSTEM_COLLECTIONS = new Set(["users", "roles", "audit-logs"]);
const CONTENT_MANAGER_BACK_LINK = "@/components/admin/back-to-collection-list#BackToCollectionList";
const PUBLIC_PATHS_BY_RESOURCE: Record<string, string[]> = {
  announcements: ["/", "/courses"],
  campaigns: ["/", "/courses"],
  categories: ["/", "/explore", "/categories"],
  courses: ["/", "/courses"],
  events: ["/", "/courses"],
  faq: ["/courses", "/schools-partners", "/get-involved"],
  home: ["/"],
  logos: ["/", "/partners", "/schools-partners"],
  media: ["/", "/explore", "/categories", "/courses"],
  pages: ["/sitemap.xml"],
  siteSettings: ["/", "/about", "/impact", "/contact"],
  testimonials: ["/", "/about", "/impact", "/schools-partners"],
  videos: ["/", "/explore", "/categories"],
};

const ROUTE_REVALIDATION_COLLECTIONS = new Set([
  "videos", "categories", "pages", "faq", "testimonials", "logos",
  "announcements", "events", "campaigns", "courses", "media",
]);

function slugFromDocument(value: unknown): string | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  const slug = Reflect.get(value, "slug");
  return typeof slug === "string" ? slug : null;
}

function relationshipIds(value: unknown): number[] {
  const values = Array.isArray(value) ? value : [value];
  return values.flatMap((entry) => {
    if (typeof entry === "number" && Number.isSafeInteger(entry)) return [entry];
    if (typeof entry !== "object" || entry === null || Array.isArray(entry)) return [];
    const id = Reflect.get(entry, "id");
    return typeof id === "number" && Number.isSafeInteger(id) ? [id] : [];
  });
}

async function revalidateVideoCategoryPaths(req: Parameters<CollectionAfterChangeHook>[0]["req"], ...docs: unknown[]): Promise<void> {
  const ids = new Set(docs.flatMap((doc) => {
    if (typeof doc !== "object" || doc === null || Array.isArray(doc)) return [];
    return relationshipIds(Reflect.get(doc, "categories"));
  }));

  for (const id of ids) {
    const category = await req.payload.findByID({ collection: "categories", id, depth: 0, overrideAccess: true, req }).catch(() => null);
    if (category && typeof category.slug === "string") revalidatePath(`/categories/${category.slug}`);
  }
}

function collectionRevalidationPaths(resourceSlug: string, doc: unknown, previousDoc?: unknown): Set<string> {
  const paths = new Set(PUBLIC_PATHS_BY_RESOURCE[resourceSlug] ?? []);
  if (resourceSlug === "pages") {
    for (const path of pageRevalidationPaths(slugFromDocument(previousDoc), slugFromDocument(doc))) paths.add(path);
  }
  if (resourceSlug === "categories") {
    for (const slug of [slugFromDocument(previousDoc), slugFromDocument(doc)]) {
      if (slug) paths.add(`/categories/${slug}`);
    }
  }
  return paths;
}

export function collectionRevalidationHook(resourceSlug: string): CollectionAfterChangeHook {
  return async ({ context, doc, previousDoc, req }) => {
    if (context.skipRevalidate !== true) {
      for (const path of collectionRevalidationPaths(resourceSlug, doc, previousDoc)) revalidatePath(path);
      if (ROUTE_REVALIDATION_COLLECTIONS.has(resourceSlug) && resourceSlug !== "pages") {
        const pages = await req.payload.find({
          collection: "pages",
          depth: 0,
          limit: 500,
          overrideAccess: true,
          req,
        });
        for (const page of pages.docs) revalidatePath(`/${page.slug}`);
      }
      if (resourceSlug === "videos") await revalidateVideoCategoryPaths(req, previousDoc, doc);
    }
    return doc;
  };
}

export function collectionDeleteRevalidationHook(resourceSlug: string): CollectionAfterDeleteHook {
  return async ({ context, doc, req }) => {
    if (context.skipRevalidate !== true) {
      for (const path of collectionRevalidationPaths(resourceSlug, doc)) revalidatePath(path);
      if (ROUTE_REVALIDATION_COLLECTIONS.has(resourceSlug) && resourceSlug !== "pages") {
        const pages = await req.payload.find({
          collection: "pages",
          depth: 0,
          limit: 500,
          overrideAccess: true,
          req,
        });
        for (const page of pages.docs) revalidatePath(`/${page.slug}`);
      }
      if (resourceSlug === "videos") await revalidateVideoCategoryPaths(req, doc);
    }
    return doc;
  };
}

function combineAccess(first: Access | undefined, second: Access): Access {
  if (!first) return second;
  return async (args) => {
    const [firstResult, secondResult] = await Promise.all([first(args), second(args)]);
    if (firstResult === false || secondResult === false) return false;
    if (typeof firstResult === "object" && typeof secondResult === "object") {
      return { and: [firstResult, secondResult] } satisfies Where;
    }
    if (typeof firstResult === "object") return firstResult;
    if (typeof secondResult === "object") return secondResult;
    return firstResult && secondResult;
  };
}

function resourceReadAccess(collection: CollectionConfig): Access {
  if (!collection.versions) return can(collection.slug, "read");
  return async (args) => args.req.user
    ? canRequest(args.req, collection.slug, "read")
    : publishedOnly(args);
}

export function applyCollectionPolicies(
  collections: readonly CollectionConfig[],
  resources: readonly PermissionResource[],
): CollectionConfig[] {
  return collections.map((collection) => {
    if (PRIVATE_SYSTEM_COLLECTIONS.has(collection.slug)) return collection;
    const resource = resources.find((candidate) => candidate.slug === collection.slug);
    if (!resource) return collection;

    const audience = resource.audience;
    const originalReadAccess = collection.access?.read;
    const permissionReadAccess = combineAccess(originalReadAccess, resourceReadAccess(collection));
    const beforeChange = [...(collection.hooks?.beforeChange ?? [])];
    if (resource.drafts) beforeChange.push(publishGate(resource.slug));
    const afterChange = [
      ...(collection.hooks?.afterChange ?? []),
      ...(!audience ? [auditAfterChange(resource.slug)] : []),
      ...(!audience && !ROUTE_REVALIDATION_COLLECTIONS.has(resource.slug) ? [collectionRevalidationHook(resource.slug)] : []),
    ];
    const afterDelete = [
      ...(collection.hooks?.afterDelete ?? []),
      ...(!audience ? [auditAfterDelete(resource.slug)] : []),
      ...(!audience && !ROUTE_REVALIDATION_COLLECTIONS.has(resource.slug) ? [collectionDeleteRevalidationHook(resource.slug)] : []),
    ];

    return {
      ...collection,
      admin: collection.admin?.group === "Content Manager"
        ? {
            ...collection.admin,
            components: {
              ...collection.admin.components,
              edit: {
                ...collection.admin.components?.edit,
                beforeDocumentControls: [
                  ...(collection.admin.components?.edit?.beforeDocumentControls ?? []),
                  CONTENT_MANAGER_BACK_LINK,
                ],
              },
            },
          }
        : collection.admin,
      access: {
        ...collection.access,
        admin: async ({ req }) => canRequest(req, resource.slug, "read"),
        create: audience ? () => false : combineAccess(collection.access?.create, can(resource.slug, "create")),
        read: resource.slug === "media"
          ? async (args) => args.isReadingStaticFile
            ? originalReadAccess ? originalReadAccess(args) : true
            : permissionReadAccess(args)
          : permissionReadAccess,
        update: audience ? () => false : combineAccess(collection.access?.update, can(resource.slug, "update")),
        delete: audience ? () => false : combineAccess(collection.access?.delete, can(resource.slug, "delete")),
      },
      hooks: {
        ...collection.hooks,
        afterChange,
        afterDelete,
        beforeChange,
      },
    };
  });
}

export function applyGlobalPolicies(
  globals: readonly GlobalConfig[],
  resources: readonly PermissionResource[],
): GlobalConfig[] {
  return globals.map((global) => {
    const resource = resources.find((candidate) => candidate.slug === global.slug);
    if (!resource) return global;

    return {
      ...global,
      access: {
        ...global.access,
        read: combineAccess(global.access?.read, async ({ req }) => {
          if (req.user) return canRequest(req, resource.slug, "read");
          return global.versions ? { _status: { equals: "published" } } : true;
        }),
        readVersions: combineAccess(global.access?.readVersions, can(resource.slug, "read")),
        update: combineAccess(global.access?.update, can(resource.slug, "update")),
      },
      hooks: {
        ...global.hooks,
        beforeChange: [
          ...(global.hooks?.beforeChange ?? []),
          async ({ data, req }) => {
            if (resource.drafts && Reflect.get(data, "_status") === "published" && !(await canRequest(req, resource.slug, "publish"))) {
              throw new APIError("You do not have permission to publish this resource.", 403);
            }
            return data;
          },
        ],
        afterChange: [
          ...(global.hooks?.afterChange ?? []),
          ({ context }) => {
            if (context.skipRevalidate !== true) {
              if (resource.slug === "siteSettings") {
                revalidatePath("/", "layout");
              } else {
                for (const path of PUBLIC_PATHS_BY_RESOURCE[resource.slug] ?? ["/"]) revalidatePath(path);
              }
            }
          },
        ],
      },
    };
  });
}

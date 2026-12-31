import { APIError, type Access, type CollectionAfterChangeHook, type CollectionAfterDeleteHook, type CollectionConfig, type GlobalConfig, type Where } from "payload";
import { can, canRequest, publishedOnly } from "@/components/payload/access/role-access";
import type { PermissionResource } from "@/components/payload/access/resources";
import { auditAfterChange, auditAfterDelete } from "@/components/payload/audit/write-audit";
import { publishGate } from "@/components/payload/access/publish-gate";
import { revalidateResource } from "@/lib/cms/revalidate";

const PRIVATE_SYSTEM_COLLECTIONS = new Set(["users", "roles", "audit-logs"]);

/**
 * Collections that must be readable by anonymous visitors without authentication.
 * Public Media read access is necessary for anonymous public pages to populate
 * Media relationships and serve associated files. SDG goals have no drafts;
 * what is saved is shown on the public SDG Series pages.
 */
const PUBLIC_READ_COLLECTIONS = new Set(["media", "sdg-goals"]);

const CONTENT_MANAGER_BACK_LINK = "@/components/admin/back-to-collection-list#BackToCollectionList";

function slugFromDocument(value: unknown): string | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  const slug = Reflect.get(value, "slug");
  return typeof slug === "string" ? slug : null;
}

export function collectionRevalidationHook(resourceSlug: string): CollectionAfterChangeHook {
  return async ({ context, doc, previousDoc }) => {
    if (context.skipRevalidate !== true) {
      const slug = slugFromDocument(doc);
      const prevSlug = slugFromDocument(previousDoc);
      revalidateResource(resourceSlug, slug ?? undefined);
      if (prevSlug && prevSlug !== slug) {
        revalidateResource(resourceSlug, prevSlug);
      }
    }
    return doc;
  };
}

export function collectionDeleteRevalidationHook(resourceSlug: string): CollectionAfterDeleteHook {
  return async ({ context, doc }) => {
    if (context.skipRevalidate !== true) {
      const slug = slugFromDocument(doc);
      revalidateResource(resourceSlug, slug ?? undefined);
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
  if (PUBLIC_READ_COLLECTIONS.has(collection.slug)) {
    return async (args) =>
      (args.req.user
        ? canRequest(args.req, collection.slug, "read")
        : true);
  }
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
      ...(!audience ? [auditAfterChange(resource.slug), collectionRevalidationHook(resource.slug)] : []),
    ];
    const afterDelete = [
      ...(collection.hooks?.afterDelete ?? []),
      ...(!audience ? [auditAfterDelete(resource.slug), collectionDeleteRevalidationHook(resource.slug)] : []),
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
              revalidateResource(resource.slug);
            }
          },
        ],
      },
    };
  });
}

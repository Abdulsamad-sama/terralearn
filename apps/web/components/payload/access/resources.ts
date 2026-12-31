import type { CollectionConfig, Field, FieldAccess, GlobalConfig } from "payload";
import type { Role } from "@/payload-types";

export type PermissionAction = "read" | "create" | "update" | "delete" | "publish" | "send";

export type PermissionResource = {
  label: string;
  slug: string;
  drafts: boolean;
  sendable?: boolean;
  kind: "collection" | "global";
  audience: boolean;
};

export type RolePermissionEntry = NonNullable<Role["permissions"]>[number];
type RoleResourceSlug = RolePermissionEntry["resource"];

const PERMISSION_RESOURCE_CATALOG = [
  { slug: "videos", label: "Videos", drafts: true },
  { slug: "categories", label: "Categories", drafts: true },
  { slug: "sdg-goals", label: "SDG goals", drafts: false },
  { slug: "pages", label: "Pages", drafts: true },
  { slug: "faq", label: "FAQ", drafts: true },
  { slug: "testimonials", label: "Testimonials", drafts: true },
  { slug: "logos", label: "Logos", drafts: true },
  { slug: "announcements", label: "Announcements", drafts: true },
  { slug: "events", label: "Events", drafts: true },
  { slug: "campaigns", label: "Campaigns", drafts: true },
  { slug: "courses", label: "Courses", drafts: true },
  { slug: "media", label: "Media", drafts: false },
  { slug: "subscribers", label: "Subscribers", drafts: false, audience: true },
  { slug: "inquiries", label: "Inquiries", drafts: false, audience: true },
  { slug: "waitlist", label: "Waitlist", drafts: false, audience: true },
  { slug: "email-preferences", label: "Email Preferences", drafts: false, audience: true },
  { slug: "broadcasts", label: "Broadcasts", drafts: false, sendable: true },
  { slug: "broadcast-deliveries", label: "Broadcast Deliveries", drafts: false, audience: true },
  { slug: "home", label: "Home (old sections)", drafts: true, kind: "global" },
  { slug: "homePage", label: "Home", drafts: false, kind: "global" },
  { slug: "aboutPage", label: "About Us", drafts: false, kind: "global" },
  { slug: "schoolsPage", label: "Schools & Organisations", drafts: false, kind: "global" },
  { slug: "faqsPage", label: "FAQs page", drafts: false, kind: "global" },
  { slug: "pricingPage", label: "Pricing page", drafts: false, kind: "global" },
  { slug: "libraryPage", label: "Learning Library page", drafts: false, kind: "global" },
  { slug: "demoPage", label: "Book a Demo page", drafts: false, kind: "global" },
  { slug: "partnerPage", label: "Partner with Us page", drafts: false, kind: "global" },
  { slug: "learnerHome", label: "Learning app home", drafts: false, kind: "global" },
  { slug: "siteSettings", label: "Site Settings", drafts: false, kind: "global" },
  { slug: "navigation", label: "Navigation", drafts: false, kind: "global" },
  { slug: "footer", label: "Footer", drafts: false, kind: "global" },
] as const;

const NON_PERMISSION_COLLECTIONS = new Set(["users", "roles", "audit-logs"]);

export function isKnownPermissionResource(
  slug: string,
  collections: readonly CollectionConfig[],
  globals: readonly GlobalConfig[],
): boolean {
  return PERMISSION_RESOURCE_CATALOG.some((resource) => resource.slug === slug) ||
    collections.some((collection) => collection.slug === slug && !NON_PERMISSION_COLLECTIONS.has(slug)) ||
    globals.some((global) => global.slug === slug);
}

function hasDrafts(versions: CollectionConfig["versions"]): boolean {
  if (versions === true) return true;
  return typeof versions === "object" && versions !== null && versions.drafts === true;
}

function hasGlobalDrafts(versions: GlobalConfig["versions"]): boolean {
  if (versions === true) return true;
  return typeof versions === "object" && versions !== null && versions.drafts === true;
}

function getResourceLabel(collection: CollectionConfig): string {
  const label = collection.labels?.plural ?? collection.labels?.singular;
  if (typeof label === "string") return label;
  return collection.slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function buildPermissionResources(
  collections: readonly CollectionConfig[],
  globals: readonly GlobalConfig[],
): PermissionResource[] {
  const resources = new Map<string, PermissionResource>(
    PERMISSION_RESOURCE_CATALOG.map((resource) => {
      const kind = "kind" in resource && resource.kind === "global" ? "global" : "collection";
      const audience = "audience" in resource && resource.audience === true;
      const sendable = "sendable" in resource && resource.sendable === true;
      return [resource.slug, {
        label: resource.label,
        slug: resource.slug,
        drafts: resource.drafts,
        ...(sendable ? { sendable: true } : {}),
        kind,
        audience,
      }];
    }),
  );

  for (const collection of collections) {
    if (NON_PERMISSION_COLLECTIONS.has(collection.slug)) continue;
    const known = resources.get(collection.slug);
    resources.set(collection.slug, {
      label: known?.label ?? getResourceLabel(collection),
      slug: collection.slug,
      drafts: hasDrafts(collection.versions),
      ...(known?.sendable ? { sendable: true } : {}),
      kind: "collection",
      audience: known?.audience ?? false,
    });
  }

  for (const global of globals) {
    const known = resources.get(global.slug);
    resources.set(global.slug, {
      label: known?.label ?? (typeof global.label === "string" ? global.label : global.slug),
      slug: global.slug,
      drafts: hasGlobalDrafts(global.versions),
      kind: "global",
      audience: false,
    });
  }

  return [...resources.values()].sort((left, right) => left.label.localeCompare(right.label));
}

export function permissionFields(resources: readonly PermissionResource[], updateAccess?: FieldAccess<Role>): Field[] {
  return [{
    name: "permissions",
    type: "array",
    label: "Permissions",
    ...(updateAccess ? { access: { update: updateAccess } } : {}),
    admin: { description: "Each row grants specific actions on one resource." },
    fields: [
      {
        name: "resource",
        type: "select",
        required: true,
        options: resources.map(({ label, slug }) => ({ label, value: slug })),
        admin: { isClearable: false },
      },
      { name: "read", type: "checkbox", label: "Read", defaultValue: false },
      { name: "create", type: "checkbox", label: "Create", defaultValue: false },
      { name: "update", type: "checkbox", label: "Update", defaultValue: false },
      { name: "delete", type: "checkbox", label: "Delete", defaultValue: false },
      {
        name: "publish",
        type: "checkbox",
        label: "Publish",
        defaultValue: false,
        admin: {
          condition: (_data, siblingData) => {
            const resourceSlug = siblingData?.resource;
            return typeof resourceSlug === "string" && resources.some((resource) => resource.slug === resourceSlug && resource.drafts);
          },
        },
      },
      {
        name: "send",
        type: "checkbox",
        label: "Send",
        defaultValue: false,
        admin: {
          condition: (_data, siblingData) => {
            const resourceSlug = siblingData?.resource;
            return typeof resourceSlug === "string" && resources.some((resource) => resource.slug === resourceSlug && resource.sendable === true);
          },
        },
      },
    ],
  }];
}

export const EDITOR_CAN_PUBLISH = true;

export const EDITOR_CONTENT_RESOURCES = new Set([
  "videos", "categories", "sdg-goals", "pages", "faq", "testimonials", "logos",
  "announcements", "events", "campaigns", "courses", "media",
  "home", "homePage", "aboutPage", "schoolsPage", "faqsPage", "pricingPage", "libraryPage",
  "demoPage", "partnerPage", "learnerHome",
]);

export function createDefaultPermissions(
  resources: readonly PermissionResource[],
  role: "Admin" | "Editor" | "Custom",
): NonNullable<Role["permissions"]> {
  return resources.flatMap((resource) => {
    if (!isConfiguredRoleResource(resource.slug, resources)) return [];
    const isEditorContent = EDITOR_CONTENT_RESOURCES.has(resource.slug);

    return [{
      resource: resource.slug,
      read: role === "Admin" || (role === "Editor" && isEditorContent),
      create: role === "Admin" || (role === "Editor" && isEditorContent && resource.kind === "collection"),
      update: role === "Admin" || (role === "Editor" && isEditorContent),
      delete: role === "Admin",
      publish: role === "Admin"
        ? resource.drafts
        : (role === "Editor" && EDITOR_CAN_PUBLISH && isEditorContent && resource.drafts),
      ...(resource.sendable ? { send: role === "Admin" } : {}),
    }];
  });
}

function isConfiguredRoleResource(
  slug: string,
  resources: readonly PermissionResource[],
): slug is RoleResourceSlug {
  return resources.some((resource) => resource.slug === slug);
}

export function validatePermissionData(
  value: unknown,
  resources: readonly PermissionResource[],
): string | true {
  if (!Array.isArray(value)) return "Permissions must be a list of resource rows.";
  const seenResources = new Set<string>();
  const allowedActions = ["read", "create", "update", "delete", "publish", "send"] as const;
  for (const entry of value) {
    if (!isRecord(entry) || typeof entry.resource !== "string") return "Each permission row needs a resource.";
    const allowedFields = new Set<string>(["id", "resource", ...allowedActions]);
    for (const fieldName of Object.keys(entry)) {
      if (!allowedFields.has(fieldName)) return `Unknown permission field: ${fieldName}.`;
    }
    if (entry.id !== undefined && typeof entry.id !== "string") return "Permission row IDs must be strings.";
    const resource = resources.find((candidate) => candidate.slug === entry.resource);
    if (!resource) return `Unknown permission resource: ${entry.resource}.`;
    if (seenResources.has(resource.slug)) return `Duplicate permission row for ${resource.label}.`;
    seenResources.add(resource.slug);
    for (const action of allowedActions) {
      const enabled = entry[action];
      if (action === "publish" && enabled === true && !resource.drafts) {
        return `Publish permission is not available for ${resource.label}.`;
      }
      if (action === "send" && enabled === true && !resource.sendable) {
        return `Send permission is not available for ${resource.label}.`;
      }
      if (enabled !== undefined && typeof enabled !== "boolean") {
        return `${resource.label} ${action} permission must be true or false.`;
      }
    }
  }
  return true;
}

export function hasPermission(
  permissions: unknown,
  resourceKey: string,
  action: PermissionAction,
): boolean {
  if (!Array.isArray(permissions)) return false;
  return permissions.some((entry) => isRecord(entry) && entry.resource === resourceKey && entry[action] === true);
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

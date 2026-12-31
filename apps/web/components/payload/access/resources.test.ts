import { describe, expect, it } from "vitest";
import type { CollectionConfig, GlobalConfig } from "payload";
import { buildPermissionResources, createDefaultPermissions, hasPermission, isKnownPermissionResource, validatePermissionData } from "@/components/payload/access/resources";
import { assertNotLastAdmin, assertRoleMayBeDeleted } from "@/components/payload/access/role-access";

const resources = buildPermissionResources([], []);
const audienceSlugs = new Set(["subscribers", "inquiries", "waitlist"]);
const editorContentSlugs = new Set([
  "videos", "categories", "sdg-goals", "pages", "faq", "testimonials", "logos",
  "announcements", "events", "campaigns", "courses", "media", "home", "homePage", "aboutPage", "schoolsPage", "faqsPage", "pricingPage", "libraryPage", "demoPage", "partnerPage", "learnerHome",
]);

describe("generated role permission matrix", () => {
  it("contains every V1 collection and global resource from the permission catalog", () => {
    expect(resources.map(({ slug }) => slug)).toEqual(expect.arrayContaining([
      "videos", "categories", "pages", "faq", "testimonials", "logos",
      "announcements", "events", "campaigns", "courses", "media",
      "subscribers", "inquiries", "waitlist", "home", "siteSettings",
    ]));
  });

  it("automatically includes newly configured collections and globals with publish only for drafts", () => {
    const newCollection = {
      slug: "learning-stories",
      labels: { plural: "Learning Stories" },
      fields: [],
      versions: { drafts: true },
    } satisfies CollectionConfig;
    const newGlobal = {
      slug: "impactPage",
      label: "Impact Page",
      fields: [],
    } satisfies GlobalConfig;
    const generated = buildPermissionResources([newCollection], [newGlobal]);
    const collectionResource = generated.find(({ slug }) => slug === "learning-stories");
    const globalResource = generated.find(({ slug }) => slug === "impactPage");
    expect(collectionResource).toMatchObject({ label: "Learning Stories", drafts: true, kind: "collection" });
    expect(globalResource).toMatchObject({ label: "Impact Page", kind: "global", drafts: false });
    const generatedPermissions: readonly unknown[] = createDefaultPermissions(generated, "Admin");
    expect(generatedPermissions.some((entry) =>
      typeof entry === "object" && entry !== null &&
      Reflect.get(entry, "resource") === "learning-stories" &&
      Reflect.get(entry, "publish") === true
    )).toBe(true);
  });

  it("grants the Admin role all operations, adding publish only for draft-enabled resources", () => {
    const permissions = createDefaultPermissions(resources, "Admin");
    for (const resource of resources) {
      for (const action of ["read", "create", "update", "delete"] as const) {
        expect(hasPermission(permissions, resource.slug, action)).toBe(true);
      }
      expect(hasPermission(permissions, resource.slug, "publish")).toBe(resource.drafts);
    }
  });

  it("grants Editor content CRUD and publish (for draft resources), excluding delete and audience resources", () => {
    const permissions = createDefaultPermissions(resources, "Editor");
    for (const resource of resources) {
      const canEditContent = editorContentSlugs.has(resource.slug);
      expect(hasPermission(permissions, resource.slug, "read")).toBe(canEditContent);
      expect(hasPermission(permissions, resource.slug, "create")).toBe(canEditContent && resource.kind === "collection");
      expect(hasPermission(permissions, resource.slug, "update")).toBe(canEditContent);
      expect(hasPermission(permissions, resource.slug, "delete")).toBe(false);
      expect(hasPermission(permissions, resource.slug, "publish")).toBe(canEditContent && resource.drafts);
      if (audienceSlugs.has(resource.slug)) expect(canEditContent).toBe(false);
    }
  });

  it("fails closed for absent roles, unknown resources and missing action values", () => {
    const editor = createDefaultPermissions(resources, "Editor");
    expect(hasPermission(null, "videos", "read")).toBe(false);
    expect(hasPermission(editor, "not-configured", "read")).toBe(false);
    expect(hasPermission(editor, "siteSettings", "publish")).toBe(false);
    expect(hasPermission(editor, "videos", "publish")).toBe(true);
    expect(isKnownPermissionResource("unknown", [], [])).toBe(false);
    expect(isKnownPermissionResource("users", [], [])).toBe(false);
    expect(isKnownPermissionResource("custom-content", [{ slug: "custom-content", fields: [] }], [])).toBe(true);
  });

  it("rejects unknown matrix resources, duplicate rows and publish on non-draft resources", () => {
    expect(validatePermissionData([{ resource: "users", read: true }], resources)).toContain("Unknown permission resource");
    expect(validatePermissionData([
      { resource: "videos", read: true },
      { resource: "videos", update: true },
    ], resources)).toContain("Duplicate permission row");
    expect(validatePermissionData([{ resource: "media", publish: true }], resources)).toContain("Publish permission is not available");
    expect(validatePermissionData([{ resource: "videos", users: true }], resources)).toContain("Unknown permission field");
  });
});

describe("role and last-admin guards", () => {
  it("prevents deleting system roles and roles assigned to users", () => {
    expect(assertRoleMayBeDeleted({ assignedUsers: 0, isLockedAdmin: true })).toContain("system Admin");
    expect(assertRoleMayBeDeleted({ assignedUsers: 1, isLockedAdmin: false })).toContain("assigned to a user");
    expect(assertRoleMayBeDeleted({ assignedUsers: 0, isLockedAdmin: false })).toBe(true);
  });

  it("prevents self-removal and removing the final active Admin", () => {
    expect(assertNotLastAdmin({ remainingActiveAdmins: 3, operation: "demote", isSelf: true })).toContain("your own");
    expect(assertNotLastAdmin({ remainingActiveAdmins: 0, operation: "delete", isSelf: false })).toContain("last active Admin");
    expect(assertNotLastAdmin({ remainingActiveAdmins: 1, operation: "disable", isSelf: false })).toBe(true);
  });
});

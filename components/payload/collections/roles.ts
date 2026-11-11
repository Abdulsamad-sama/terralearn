import { APIError, type CollectionBeforeChangeHook, type CollectionBeforeDeleteHook, type CollectionConfig, type FieldAccess, type PayloadRequest } from "payload";
import type { Role } from "@/payload-types";
import { isSystemAdminRequest, assertRoleMayBeDeleted } from "@/components/payload/access/role-access";
import { createDefaultPermissions, permissionFields, validatePermissionData, type PermissionResource } from "@/components/payload/access/resources";
import { auditAfterChange, auditAfterDelete } from "@/components/payload/audit/write-audit";

function roleBeforeChange(resources: readonly PermissionResource[]): CollectionBeforeChangeHook<Role> {
  return async ({ context, data, operation, originalDoc }) => {
    const seedIsAllowed = context.allowSystemRoleSeed === true;
    if (operation === "create" && data.isSystem === true && !seedIsAllowed) {
      throw new APIError("System roles can only be created by the role seeder.", 403);
    }
    if (operation === "update" && originalDoc?.isSystem && !seedIsAllowed) {
      throw new APIError(`The system ${originalDoc.name} role is immutable.`, 403);
    }
    if (
      operation === "update" &&
      data.isSystem !== undefined &&
      data.isSystem !== originalDoc?.isSystem &&
      !seedIsAllowed
    ) {
      throw new APIError("The system role flag cannot be changed by an Admin.", 403);
    }
    const permissions = data.permissions ?? (operation === "create" ? createDefaultPermissions(resources, "Custom") : undefined);
    if (permissions !== undefined) {
      const result = validatePermissionData(permissions, resources);
      if (result !== true) throw new APIError(result, 400);
    }
    return {
      ...data,
      ...(permissions !== undefined ? { permissions } : {}),
      ...(operation === "create" && !seedIsAllowed ? { isSystem: false } : {}),
    };
  };
}

const roleBeforeDelete: CollectionBeforeDeleteHook = async ({ id, req }) => {
  if (typeof id !== "number") throw new APIError("Invalid role ID.", 400);
  const role = await req.payload.findByID({
    collection: "roles",
    id,
    depth: 0,
    overrideAccess: true,
  });
  if (role.isSystem === true && role.name === "Admin") {
    throw new APIError("The system Admin role cannot be deleted.", 400);
  }
  const assigned = await req.payload.find({
    collection: "users",
    where: { roleAssignment: { equals: id } },
    depth: 0,
    limit: 1,
    overrideAccess: true,
  });
  if (assigned.totalDocs > 0) {
    throw new APIError("A role assigned to a user cannot be deleted.", 400);
  }
  if (role.isSystem === true) {
    throw new APIError(`The system ${role.name} role cannot be deleted.`, 400);
  }
};

function adminOnlyRoleAccess(req: PayloadRequest): Promise<boolean> {
  return isSystemAdminRequest(req);
}

const editableRoleFields: FieldAccess<Role> = async ({ doc, req }) =>
  (await isSystemAdminRequest(req)) && doc?.isSystem !== true;

export function createRolesCollection(resources: readonly PermissionResource[]): CollectionConfig<"roles"> {
  return {
    slug: "roles",
    admin: {
      group: "Settings",
      useAsTitle: "name",
      defaultColumns: ["name", "description", "isSystem", "updatedAt"],
      components: {
        edit: {
          beforeDocumentControls: ["@/components/admin/cms-guide-help-button#CMSGuideHelpButton"],
        },
      },
      description: "System roles (Admin, Editor) are fixed in code. Custom roles are editable.",
    },
    access: {
      admin: ({ req }) => adminOnlyRoleAccess(req),
      create: ({ req }) => adminOnlyRoleAccess(req),
      delete: ({ req }) => adminOnlyRoleAccess(req),
      read: ({ req }) => adminOnlyRoleAccess(req),
      update: ({ req }) => adminOnlyRoleAccess(req),
    },
    hooks: {
      afterChange: [auditAfterChange("roles")],
      afterDelete: [auditAfterDelete("roles")],
      beforeChange: [roleBeforeChange(resources)],
      beforeDelete: [roleBeforeDelete],
    },
    fields: [
      { name: "name", type: "text", required: true, unique: true, access: { update: editableRoleFields }, admin: { placeholder: "e.g. Communications Editor" } },
      { name: "description", type: "textarea", access: { update: editableRoleFields }, admin: { placeholder: "Describe what this role can manage." } },
      {
        name: "isSystem",
        type: "checkbox",
        defaultValue: false,
        access: { update: () => false },
        admin: { readOnly: true, position: "sidebar" },
      },
      ...permissionFields(resources, editableRoleFields),
    ],
  };
}

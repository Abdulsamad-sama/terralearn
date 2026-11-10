import type { Payload } from "payload";
import type { PermissionResource } from "@/components/payload/access/resources";
import { createDefaultPermissions } from "@/components/payload/access/resources";
import type { Role } from "@/payload-types";

const SYSTEM_ROLE_CONTEXT = { allowSystemRoleSeed: true, skipAudit: true };

function seededPermissions(name: "Admin" | "Editor", resources: readonly PermissionResource[], existing: Role["permissions"]): NonNullable<Role["permissions"]> {
  const defaults = createDefaultPermissions(resources, name);
  if (name === "Admin" || !existing) return defaults;

  const existingByResource = new Map(existing.map((entry) => [entry.resource, entry]));
  return defaults.map((entry) => existingByResource.get(entry.resource) ?? entry);
}

function permissionsMatch(
  current: Role["permissions"],
  desired: NonNullable<Role["permissions"]>,
): boolean {
  if (!current || current.length !== desired.length) return false;
  return desired.every((entry) => {
    const existing = current.find((candidate) => candidate.resource === entry.resource);
    return existing !== undefined &&
      existing.read === entry.read &&
      existing.create === entry.create &&
      existing.update === entry.update &&
      existing.delete === entry.delete &&
      existing.publish === entry.publish;
  });
}

export async function seedSystemRoles(payload: Payload, resources: readonly PermissionResource[]): Promise<void> {
  try {
    for (const name of ["Admin", "Editor"] as const) {
      const result = await payload.find({
        collection: "roles",
        where: { name: { equals: name } },
        depth: 0,
        limit: 1,
        overrideAccess: true,
      });
      const existing = result.docs[0];
      if (existing) {
        if (existing.isSystem !== true) {
          console.error(`A non-system role already uses the reserved name ${name}.`);
          continue;
        }
        const permissions = seededPermissions(name, resources, existing.permissions);
        const description = name === "Admin" ? "Full access to the TerraLearn CMS." : "Editorial access without publish or audience permissions.";
        if (existing.description === description && permissionsMatch(existing.permissions, permissions)) continue;
        await payload.update({
          collection: "roles",
          id: existing.id,
          data: {
            description,
            isSystem: true,
            permissions,
          },
          context: SYSTEM_ROLE_CONTEXT,
          overrideAccess: true,
        });
        continue;
      }

      await payload.create({
        collection: "roles",
        data: {
          name,
          description: name === "Admin" ? "Full access to the TerraLearn CMS." : "Editorial access without publish or audience permissions.",
          isSystem: true,
          permissions: createDefaultPermissions(resources, name),
        },
        context: SYSTEM_ROLE_CONTEXT,
        overrideAccess: true,
      });
    }
  } catch (error) {
    console.error("Could not reconcile system roles on startup:", error);
  }
}

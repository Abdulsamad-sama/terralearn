import type { Payload } from "payload";
import type { PermissionResource } from "@/components/payload/access/resources";
import { createDefaultPermissions } from "@/components/payload/access/resources";
import type { Role } from "@/payload-types";

const SYSTEM_ROLE_CONTEXT = { allowSystemRoleSeed: true, skipAudit: true };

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
      const permissions = createDefaultPermissions(resources, name);
      const description = name === "Admin"
        ? "Full access to the TerraLearn CMS."
        : "Editorial access to create and publish content, without system administration permissions.";

      if (existing) {
        if (existing.isSystem !== true) {
          console.error(`A non-system role already uses the reserved name ${name}.`);
          continue;
        }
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
          description,
          isSystem: true,
          permissions,
        },
        context: SYSTEM_ROLE_CONTEXT,
        overrideAccess: true,
      });
    }
  } catch (error) {
    const details = error instanceof Error ? error.message : String(error);
    console.error(
      `[seedSystemRoles] Schema mismatch or database error for resource "roles": ${details}. Run pnpm migrate:check`
    );
  }
}

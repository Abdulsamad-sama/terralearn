import { randomBytes } from "node:crypto";
import { APIError, type CollectionAfterChangeHook, type CollectionAfterDeleteHook, type CollectionAfterLoginHook, type CollectionBeforeChangeHook, type CollectionBeforeDeleteHook, type CollectionBeforeLoginHook } from "payload";
import type { User } from "@/payload-types";
import { assertNotLastAdmin, userHasAssignedRole } from "@/components/payload/access/role-access";
import { isRecord } from "@/components/payload/access/resources";
import { writeAudit } from "@/components/payload/audit/write-audit";

function relationshipId(value: unknown): number | null {
  if (typeof value === "number" && Number.isSafeInteger(value)) return value;
  if (!isRecord(value)) return null;
  if (typeof value.id === "number" && Number.isSafeInteger(value.id)) return value.id;
  if (typeof value.value === "number" && Number.isSafeInteger(value.value)) return value.value;
  return isRecord(value.value) && typeof value.value.id === "number" ? value.value.id : null;
}

type RoleInfo = { name: string; isSystem: boolean };

async function roleInfoFor(req: Parameters<CollectionBeforeChangeHook<User>>[0]["req"], value: unknown): Promise<RoleInfo | null> {
  if (isRecord(value) && typeof value.name === "string") return { name: value.name, isSystem: value.isSystem === true };
  const id = relationshipId(value);
  if (id === null) return null;
  const role = await req.payload.findByID({ collection: "roles", id, depth: 0, overrideAccess: true, req }).catch(() => null);
  return role ? { name: role.name, isSystem: role.isSystem === true } : null;
}

async function assertLastAdminRemains(
  req: Parameters<CollectionBeforeChangeHook<User>>[0]["req"],
  user: User,
  operation: "delete" | "demote" | "disable",
): Promise<void> {
  const roleId = relationshipId(user.roleAssignment);
  if (roleId === null) return;
  const otherAdmins = await req.payload.find({
    collection: "users",
    where: {
      and: [
        { roleAssignment: { equals: roleId } },
        { status: { not_equals: "disabled" } },
        { id: { not_equals: user.id } },
      ],
    },
    depth: 0,
    limit: 1,
    overrideAccess: true,
    req,
  });
  const isSelf = req.user?.id === user.id;
  const result = assertNotLastAdmin({
    remainingActiveAdmins: otherAdmins.totalDocs,
    operation,
    isSelf,
  });
  if (result !== true) throw new APIError(result, 400);
}

async function bootstrapFirstAdmin(
  req: Parameters<CollectionBeforeChangeHook<User>>[0]["req"],
  data: Partial<User>,
  context: Parameters<CollectionBeforeChangeHook<User>>[0]["context"],
): Promise<boolean> {
  const existingUsers = await req.payload.find({
    collection: "users",
    depth: 0,
    limit: 1,
    overrideAccess: true,
    req,
  });

  if (existingUsers.totalDocs === 0) {
    const roles = await req.payload.find({
      collection: "roles",
      where: { name: { equals: "Admin" } },
      depth: 0,
      limit: 1,
      overrideAccess: true,
      req,
    });
    const adminRole = roles.docs[0];
    if (!adminRole) throw new APIError("The system Admin role has not been initialized.", 503);
    data.roleAssignment = adminRole.id;
    data.status = "active";
    context.firstAdminBootstrap = true;
    return true;
  }
  return false;
}

function prepareInvitedUser(data: Partial<User>): void {
  if (data.roleAssignment === undefined || data.roleAssignment === null) {
    throw new APIError("Assign a role to the new user.", 400);
  }
  data.status = "invited";
  data.password = randomBytes(32).toString("base64url");
}

async function guardAdminRemoval(
  req: Parameters<CollectionBeforeChangeHook<User>>[0]["req"],
  originalDoc: User,
  data: Partial<User>,
): Promise<void> {
  const actorIsTarget = req.user?.id === originalDoc.id;
  const currentRole = await roleInfoFor(req, originalDoc.roleAssignment);
  const nextRole = data.roleAssignment === undefined ? currentRole : await roleInfoFor(req, data.roleAssignment);
  const nextStatus = data.status ?? originalDoc.status;
  const isRemovingAdminAccess = currentRole?.isSystem === true && currentRole.name === "Admin" && (
    nextRole?.isSystem !== true || nextRole.name !== "Admin" || nextStatus === "disabled"
  );

  if (isRemovingAdminAccess) {
    await assertLastAdminRemains(req, originalDoc, nextStatus === "disabled" ? "disable" : "demote");
  } else if (actorIsTarget && data.status === "disabled") {
    throw new APIError("You cannot disable your own account.", 400);
  }
}

export const userBeforeChange: CollectionBeforeChangeHook<User> = async ({ data, operation, originalDoc, req, context }) => {
  if (operation === "create") {
    const isBootstrapped = await bootstrapFirstAdmin(req, data, context);
    if (!isBootstrapped) {
      prepareInvitedUser(data);
    }
    return data;
  }

  if (originalDoc) {
    await guardAdminRemoval(req, originalDoc, data);
  }
  return data;
};

export const userBeforeDelete: CollectionBeforeDeleteHook = async ({ id, req }) => {
  if (typeof id !== "number") throw new APIError("Invalid user ID.", 400);
  const user = await req.payload.findByID({ collection: "users", id, depth: 0, overrideAccess: true, req });
  const role = await roleInfoFor(req, user.roleAssignment);
  if (role?.isSystem === true && role.name === "Admin") await assertLastAdminRemains(req, user, "delete");
  if (req.user?.id === user.id) throw new APIError("You cannot delete your own account.", 400);
};

export const userBeforeLogin: CollectionBeforeLoginHook<User> = async ({ req, user }) => {
  if (user.status === "disabled") throw new APIError("This account is disabled.", 403);
  if (!(await userHasAssignedRole(req, user))) throw new APIError("An active role is required to sign in.", 403);
};

export const userAfterLogin: CollectionAfterLoginHook<User> = async ({ req, user }) => {
  if (user.status === "invited") {
    req.context.skipAudit = true;
    await req.payload.update({
      collection: "users",
      id: user.id,
      data: { status: "active" },
      overrideAccess: true,
      req,
    });
  }
  await writeAudit({
    action: "users.login",
    doc: user,
    entityType: "users",
    req,
  });
  return user;
};

export const userAfterChange: CollectionAfterChangeHook<User> = async ({ context, doc, operation, previousDoc, req }) => {
  if (context.skipAudit === true) return doc;

  const roleChanged = operation === "update" && relationshipId(previousDoc.roleAssignment) !== relationshipId(doc.roleAssignment);
  const statusChanged = operation === "update" && previousDoc.status !== doc.status;
  const actor = operation === "create" && doc.status === "invited"
    ? "invited"
    : operation === "create"
      ? "created"
      : roleChanged
        ? "role_changed"
        : statusChanged && doc.status === "disabled"
          ? "disabled"
          : "updated";
  const metadata = roleChanged
    ? { fromRoleId: relationshipId(previousDoc.roleAssignment), toRoleId: relationshipId(doc.roleAssignment) }
    : statusChanged
      ? { fromStatus: previousDoc.status ?? null, toStatus: doc.status ?? null }
      : undefined;
  await writeAudit({
    action: `users.${actor}`,
    doc,
    entityType: "users",
    metadata,
    req,
  });

  return doc;
};

export const userAfterDelete: CollectionAfterDeleteHook<User> = async ({ doc, req }) => {
  await writeAudit({ action: "users.deleted", doc, entityType: "users", req });
  return doc;
};

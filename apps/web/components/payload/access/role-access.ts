import type { Access, PayloadRequest } from "payload";
import { hasPermission, isKnownPermissionResource, isRecord, type PermissionAction } from "@/components/payload/access/resources";

export type RoleAuthorization = {
  isAdmin: boolean;
  permissions: unknown;
  roleId: number;
  roleName: string;
};

const REQUEST_AUTHORIZATION_CACHE = "terraLearnRoleAuthorization";

function isAuthorizationPromise(value: unknown): value is Promise<RoleAuthorization | null> {
  return value instanceof Promise;
}

function getRelationshipId(value: unknown): number | null {
  if (typeof value === "number" && Number.isSafeInteger(value)) return value;
  if (!isRecord(value)) return null;
  const relationship = value.value;
  if (typeof relationship === "number" && Number.isSafeInteger(relationship)) return relationship;
  if (isRecord(relationship) && typeof relationship.id === "number" && Number.isSafeInteger(relationship.id)) {
    return relationship.id;
  }
  return typeof value.id === "number" && Number.isSafeInteger(value.id) ? value.id : null;
}

function hasDisabledStatus(user: unknown): boolean {
  return isRecord(user) && user.status === "disabled";
}

export async function getRoleAuthorization(req: PayloadRequest): Promise<RoleAuthorization | null> {
  const authUser = req.user;
  if (!authUser) return null;
  const cached = req.context[REQUEST_AUTHORIZATION_CACHE];
  if (isAuthorizationPromise(cached)) return cached;
  if (cached === false) return null;

  const authorizationPromise = (async (): Promise<RoleAuthorization | null> => {
    const userId = typeof authUser.id === "number" ? authUser.id : Number.NaN;
    if (!Number.isSafeInteger(userId)) return null;
    const user = await req.payload.findByID({
      collection: "users",
      id: userId,
      depth: 0,
      overrideAccess: true,
      req,
    }).catch(() => null);
    if (!user || hasDisabledStatus(user)) return null;
    const roleId = getRelationshipId(user.roleAssignment);
    if (roleId === null) return null;
    const role = await req.payload.findByID({
      collection: "roles",
      id: roleId,
      depth: 0,
      overrideAccess: true,
      req,
    }).catch(() => null);
    if (!role || typeof role.name !== "string" || typeof role.isSystem !== "boolean") return null;
    return {
      isAdmin: role.name === "Admin" && role.isSystem,
      permissions: role.permissions,
      roleId: role.id,
      roleName: role.name,
    };
  })();

  req.context[REQUEST_AUTHORIZATION_CACHE] = authorizationPromise;
  const authorization = await authorizationPromise;
  if (!authorization) req.context[REQUEST_AUTHORIZATION_CACHE] = false;
  return authorization;
}

export async function userHasAssignedRole(req: PayloadRequest, user: unknown): Promise<boolean> {
  if (!isRecord(user) || hasDisabledStatus(user)) return false;
  const userId = user.id;
  const cacheKey = `${REQUEST_AUTHORIZATION_CACHE}:login:${String(userId)}`;
  const cached = req.context[cacheKey];
  if (isAuthorizationPromise(cached)) return Boolean(await cached);
  if (cached === false) return false;
  const roleId = getRelationshipId(user.roleAssignment);
  if (roleId === null) {
    req.context[cacheKey] = false;
    return false;
  }
  const rolePromise = req.payload.findByID({
    collection: "roles",
    id: roleId,
    depth: 0,
    overrideAccess: true,
    req,
  }).then((role) => Boolean(role)).catch(() => false);
  req.context[cacheKey] = rolePromise;
  return rolePromise;
}

export async function canRequest(req: PayloadRequest, resourceSlug: string, action: PermissionAction): Promise<boolean> {
  if (!isKnownPermissionResource(resourceSlug, req.payload.config.collections, req.payload.config.globals)) return false;
  const role = await getRoleAuthorization(req);
  if (!role) return false;
  return role.isAdmin || hasPermission(role.permissions, resourceSlug, action);
}

export const can = (resourceSlug: string, action: PermissionAction): Access => ({ req }) =>
  canRequest(req, resourceSlug, action);

export const publishedOnly: Access = ({ req, collectionConfig }) => {
  if (req.user) return canRequest(req, collectionConfig?.slug ?? "", "read");
  return { _status: { equals: "published" } };
};

export async function isSystemAdminRequest(req: PayloadRequest): Promise<boolean> {
  const role = await getRoleAuthorization(req);
  return role?.isAdmin ?? false;
}

export function assertNotLastAdmin(args: {
  remainingActiveAdmins: number;
  operation: "delete" | "demote" | "disable";
  isSelf: boolean;
}): string | true {
  if (args.isSelf) return "You cannot remove or disable your own admin access.";
  if (args.remainingActiveAdmins < 1) return "The last active Admin cannot be removed or disabled.";
  return true;
}

export function assertRoleMayBeDeleted(args: {
  assignedUsers: number;
  isLockedAdmin: boolean;
}): string | true {
  if (args.isLockedAdmin) return "The system Admin role cannot be deleted.";
  if (args.assignedUsers > 0) return "A role assigned to a user cannot be deleted.";
  return true;
}

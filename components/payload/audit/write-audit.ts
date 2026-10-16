import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, PayloadRequest } from "payload";
import { isRecord } from "@/components/payload/access/resources";

export type AuditMetadata = {
  deleted?: boolean;
  fromRoleId?: number | string | null;
  fromStatus?: string | null;
  roleId?: number | string | null;
  toRoleId?: number | string | null;
  toStatus?: string | null;
};

type AuditInput = {
  action: `${string}.${string}`;
  doc: unknown;
  entityType: string;
  metadata?: AuditMetadata;
  req: PayloadRequest;
};

function getId(value: unknown): string | null {
  if (!isRecord(value)) return null;
  const id = value.id;
  return typeof id === "string" || typeof id === "number" ? String(id) : null;
}

function getActorName(req: PayloadRequest): string {
  const user = req.user;
  if (isRecord(user) && typeof user.name === "string" && user.name.trim()) return user.name.trim();
  return "System / Automated";
}

function getEntityLabel(doc: unknown): string {
  if (!isRecord(doc)) return "Unnamed record";
  for (const key of ["title", "name", "filename", "question", "entityLabel"]) {
    const value = doc[key];
    if (typeof value === "string" && value.trim()) return value.trim().slice(0, 240);
  }
  return "Unnamed record";
}

function getActorId(req: PayloadRequest): number | undefined {
  const user = req.user;
  if (!isRecord(user)) return undefined;
  const id = user.id;
  return typeof id === "number" ? id : undefined;
}

export async function writeAudit({ action, doc, entityType, metadata, req }: AuditInput): Promise<void> {
  const entityId = getId(doc);
  if (!entityId) throw new Error("Audit records require a document ID.");

  const actor = getActorId(req);
  await req.payload.create({
    collection: "audit-logs",
    data: {
      action,
      actor: actor ?? undefined,
      actorName: getActorName(req),
      entityType,
      entityId,
      entityLabel: getEntityLabel(doc),
      metadata: metadata ?? {},
    },
    overrideAccess: true,
    req,
  });
}

export function auditAfterChange(entityType: string): CollectionAfterChangeHook {
  return async ({ doc, operation, req, context }) => {
    if (context.skipAudit === true || context.allowSystemRoleSeed === true) return doc;
    const action = `${entityType}.${operation === "create" ? "created" : "updated"}` as const;
    await writeAudit({ action, doc, entityType, req });
    return doc;
  };
}

export function auditAfterDelete(entityType: string): CollectionAfterDeleteHook {
  return async ({ doc, req, context }) => {
    if (context.skipAudit === true) return doc;
    await writeAudit({
      action: `${entityType}.deleted`,
      doc,
      entityType,
      metadata: { deleted: true },
      req,
    });
    return doc;
  };
}

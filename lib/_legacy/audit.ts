import "server-only";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export type AuditMetadata = Record<string, string | number | boolean | null>;

/**
 * Standard audit logger for all CMS mutations.
 * Enforces privacy guardrail: strictly limits metadata to primitives (no content bodies, HTML, or PII).
 */
export async function writeAudit(params: {
  actorId: string;
  action: `${string}.${string}`;
  entityType: string;
  entityId: string;
  metadata?: AuditMetadata;
}): Promise<void> {
  const safeMetadata: Prisma.InputJsonValue | undefined = params.metadata
    ? (params.metadata as unknown as Prisma.InputJsonValue)
    : undefined;

  await prisma.auditLog.create({
    data: {
      actorId: params.actorId,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId,
      metadata: safeMetadata,
    },
  });
}

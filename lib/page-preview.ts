import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

export const PREVIEW_TOKEN_LIFETIME_SECONDS = 7200;

type PreviewClaims = { slug: string; userId: number; expiresAt: number };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function signature(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function createPagePreviewToken(
  slug: string,
  userId: number,
  secret: string,
  lifetimeSeconds: number = PREVIEW_TOKEN_LIFETIME_SECONDS
): string {
  const claims: PreviewClaims = {
    slug,
    userId,
    expiresAt: Math.floor(Date.now() / 1000) + lifetimeSeconds,
  };
  const payload = Buffer.from(JSON.stringify(claims)).toString("base64url");
  return `${payload}.${signature(payload, secret)}`;
}

export function verifyPagePreviewToken(token: string, secret: string): PreviewClaims | null {
  const [payload, providedSignature, extra] = token.split(".");
  if (!payload || !providedSignature || extra !== undefined) return null;
  const expectedSignature = signature(payload, secret);
  const provided = Buffer.from(providedSignature, "base64url");
  const expected = Buffer.from(expectedSignature, "base64url");
  if (provided.length !== expected.length || !timingSafeEqual(provided, expected)) return null;
  try {
    const claims: unknown = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!isRecord(claims)) return null;
    const record = claims;
    if (
      typeof record.slug !== "string" ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(record.slug) ||
      typeof record.userId !== "number" || !Number.isSafeInteger(record.userId) ||
      typeof record.expiresAt !== "number" || record.expiresAt <= Math.floor(Date.now() / 1000)
    ) return null;
    return { slug: record.slug, userId: record.userId, expiresAt: record.expiresAt };
  } catch {
    return null;
  }
}

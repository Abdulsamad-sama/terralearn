import { createHmac, timingSafeEqual } from "node:crypto";
import { isEmailType, normalizeEmail, type EmailType } from "./types";

export interface UnsubscribeClaims {
  email: string;
  type: EmailType;
}

type RawUnsubscribePayload = {
  e: string;
  t: EmailType;
  v: 1;
};

function getUnsubscribeSecret(explicitSecret?: string): string {
  const secret =
    explicitSecret ??
    process.env.UNSUBSCRIBE_SECRET ??
    process.env.PAYLOAD_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("UNSUBSCRIBE_SECRET (or PAYLOAD_SECRET) must be at least 32 characters long");
  }
  return secret;
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

function getBaseUrl(explicitBaseUrl?: string): string {
  const raw =
    explicitBaseUrl ??
    process.env.NEXT_PUBLIC_SERVER_URL ??
    process.env.NEXT_PUBLIC_APP_URL ??
    "https://terralearn.org";
  return raw.replace(/\/+$/, "");
}

export function createUnsubscribeToken(
  email: string,
  type: EmailType,
  secret?: string,
): string {
  const normalized = normalizeEmail(email);
  const claims: RawUnsubscribePayload = { e: normalized, t: type, v: 1 };
  const payload = Buffer.from(JSON.stringify(claims)).toString("base64url");
  return `${payload}.${sign(payload, getUnsubscribeSecret(secret))}`;
}

export function verifyUnsubscribeToken(
  token: string,
  secret?: string,
): UnsubscribeClaims | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, providedSignature] = parts;
  if (!payload || !providedSignature) return null;

  const expectedSignature = sign(payload, getUnsubscribeSecret(secret));
  const providedBuf = Buffer.from(providedSignature, "base64url");
  const expectedBuf = Buffer.from(expectedSignature, "base64url");
  if (providedBuf.length !== expectedBuf.length || !timingSafeEqual(providedBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return null;
    const email = Reflect.get(parsed, "e");
    const type = Reflect.get(parsed, "t");
    const version = Reflect.get(parsed, "v");
    if (
      version !== 1 ||
      typeof email !== "string" ||
      !email.includes("@") ||
      !isEmailType(type)
    ) {
      return null;
    }
    return { email: normalizeEmail(email), type };
  } catch {
    return null;
  }
}

export function buildUnsubscribeUrl(
  email: string,
  type: EmailType,
  options?: { baseUrl?: string; secret?: string; manage?: boolean },
): string {
  const token = createUnsubscribeToken(email, type, options?.secret);
  const baseUrl = getBaseUrl(options?.baseUrl);
  return `${baseUrl}/unsubscribe?token=${encodeURIComponent(token)}${options?.manage ? "&manage=1" : ""}`;
}

export function buildManagePreferencesUrl(
  email: string,
  type: EmailType,
  options?: { baseUrl?: string; secret?: string },
): string {
  return buildUnsubscribeUrl(email, type, { ...options, manage: true });
}

/**
 * RFC 8058 one-click unsubscribe headers.
 * Points to the POST API endpoint directly so email clients execute one-click
 * unsubscribe without touching the scanner-safe confirmation page.
 */
export function buildUnsubscribeHeaders(
  email: string,
  type: EmailType,
  options?: { baseUrl?: string; secret?: string },
): Record<string, string> {
  const token = createUnsubscribeToken(email, type, options?.secret);
  const baseUrl = getBaseUrl(options?.baseUrl);
  const oneClickUrl = `${baseUrl}/api/email/unsubscribe?token=${encodeURIComponent(token)}`;
  return {
    "List-Unsubscribe": `<${oneClickUrl}>`,
    "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
  };
}


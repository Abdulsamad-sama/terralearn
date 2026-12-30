import { timingSafeEqual } from "node:crypto";

/** Server-to-server requests between apps/web, apps/learn, and Vercel Cron. Fails closed. */
export function hasSecret(request: Request, secret: string | undefined): boolean {
  if (!secret) return false;
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/** Email addresses of adult account holders, which live in apps/learn. */
export async function accountEmails(): Promise<string[]> {
  const base = process.env.LEARN_URL?.replace(/\/+$/, "");
  const secret = process.env.INTERNAL_API_SECRET;
  if (!base || !secret) {
    throw new Error("LEARN_URL and INTERNAL_API_SECRET must be set to email account holders.");
  }
  const response = await fetch(`${base}/api/internal/recipients`, {
    headers: { authorization: `Bearer ${secret}` },
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`Could not load account holders (${response.status}).`);
  }
  const data = (await response.json()) as { emails?: unknown };
  return Array.isArray(data.emails)
    ? data.emails.filter((email): email is string => typeof email === "string")
    : [];
}


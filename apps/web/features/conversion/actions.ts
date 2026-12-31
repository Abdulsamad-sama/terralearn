"use server";

/**
 * features/conversion/actions.ts
 *
 * Server Actions: parse → rate-limit → call service → map to ActionResult.
 * No email sending here — that belongs in afterChange hooks on each collection.
 */
import { headers } from "next/headers";
import type { ActionResult } from "@/types/action-result";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  newsletterSchema,
  waitlistSchema,
  simpleWaitlistSchema,
  inquirySchema,
  enquirySchema,
  type NewsletterInput,
  type WaitlistInput,
  type SimpleWaitlistInput,
  type InquiryInput,
  type EnquiryInput,
} from "./schemas";
import { createSubscriber, createWaitlistEntry, createInquiry, createEnquiry } from "./service";

const RATE_LIMIT_MAX = 3;
const RATE_LIMIT_WINDOW_MS = 60_000;

async function getClientIp(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  return (forwarded ? forwarded.split(",")[0]?.trim() : null) ?? "127.0.0.1";
}

function rateLimited(): ActionResult<void> {
  return { ok: false, error: { code: "RATE_LIMITED", message: "Too many requests. Please try again later." } };
}

export async function subscribeToNewsletter(data: NewsletterInput): Promise<ActionResult<void>> {
  const parsed = newsletterSchema.safeParse(data);
  if (!parsed.success) {
    return { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid email address.", fieldErrors: parsed.error.flatten().fieldErrors } };
  }
  const ip = await getClientIp();
  if (!checkRateLimit(ip, RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MS)) return rateLimited();

  const result = await createSubscriber(parsed.data).catch((err: unknown) => {
    console.error("[subscribeToNewsletter] service error", { email: parsed.data.email, err });
    return { error: "unexpected" } as const;
  });
  if ("error" in result) return { ok: false, error: { code: "CREATE_FAILED", message: "Something went wrong. Please try again." } };
  if ("duplicate" in result) return { ok: false, error: { code: "DUPLICATE_ENTRY", message: "You are already subscribed!" } };
  return { ok: true, data: undefined };
}

export async function joinWaitlist(data: WaitlistInput): Promise<ActionResult<void>> {
  const parsed = waitlistSchema.safeParse(data);
  if (!parsed.success) {
    return { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid waitlist details provided.", fieldErrors: parsed.error.flatten().fieldErrors } };
  }
  const ip = await getClientIp();
  if (!checkRateLimit(ip, RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MS)) return rateLimited();

  const result = await createWaitlistEntry(parsed.data).catch((err: unknown) => {
    console.error("[joinWaitlist] service error", { email: parsed.data.email, err });
    return { error: "unexpected" } as const;
  });
  if ("error" in result) return { ok: false, error: { code: "CREATE_FAILED", message: "Something went wrong. Please try again." } };
  if ("duplicate" in result) return { ok: false, error: { code: "DUPLICATE_ENTRY", message: "You are already on the waitlist!" } };
  return { ok: true, data: undefined };
}

export async function joinWaitlistSimple(data: SimpleWaitlistInput): Promise<ActionResult<void>> {
  const parsed = simpleWaitlistSchema.safeParse(data);
  if (!parsed.success) {
    return { ok: false, error: { code: "VALIDATION_ERROR", message: "Please enter a valid email address.", fieldErrors: parsed.error.flatten().fieldErrors } };
  }
  const ip = await getClientIp();
  if (!checkRateLimit(ip, RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MS)) return rateLimited();

  const result = await createWaitlistEntry(parsed.data).catch((err: unknown) => {
    console.error("[joinWaitlistSimple] service error", { email: parsed.data.email, err });
    return { error: "unexpected" } as const;
  });
  if ("error" in result) return { ok: false, error: { code: "CREATE_FAILED", message: "Something went wrong. Please try again." } };
  if ("duplicate" in result) return { ok: false, error: { code: "DUPLICATE_ENTRY", message: "You are already on the waitlist!" } };
  return { ok: true, data: undefined };
}

export async function submitInquiry(data: InquiryInput): Promise<ActionResult<void>> {
  const parsed = inquirySchema.safeParse(data);
  if (!parsed.success) {
    return { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid inquiry details provided.", fieldErrors: parsed.error.flatten().fieldErrors } };
  }
  const ip = await getClientIp();
  if (!checkRateLimit(ip, RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MS)) return rateLimited();

  const result = await createInquiry(parsed.data).catch((err: unknown) => {
    console.error("[submitInquiry] service error", { email: parsed.data.email, err });
    return { error: "unexpected" } as const;
  });
  if ("error" in result) return { ok: false, error: { code: "CREATE_FAILED", message: "Something went wrong. Please try again." } };
  return { ok: true, data: undefined };
}

/** Book a Demo and Partner with Us. */
export async function submitEnquiry(data: EnquiryInput): Promise<ActionResult<void>> {
  const parsed = enquirySchema.safeParse(data);
  if (!parsed.success) {
    return { ok: false, error: { code: "VALIDATION_ERROR", message: "Please check your answers and try again.", fieldErrors: parsed.error.flatten().fieldErrors } };
  }
  const ip = await getClientIp();
  if (!checkRateLimit(ip, RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MS)) return rateLimited();

  try {
    await createEnquiry(parsed.data);
  } catch (err) {
    console.error("[submitEnquiry] service error", { kind: parsed.data.kind, err });
    return { ok: false, error: { code: "CREATE_FAILED", message: "Something went wrong. Please try again." } };
  }
  return { ok: true, data: undefined };
}

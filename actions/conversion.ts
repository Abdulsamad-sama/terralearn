"use server";

import { getPayload } from "payload";
import config from "@/payload.config";
import {
  newsletterSchema, 
  waitlistSchema, 
  simpleWaitlistSchema,
  inquirySchema, 
  type NewsletterInput,
  type WaitlistInput,
  type SimpleWaitlistInput,
  type InquiryInput,
} from "@/lib/validations/conversion";
import {
  sendNewsletterConfirmation, 
  sendWaitlistConfirmation, 
  sendInquiryNotification 
} from "@/lib/email";
import { headers } from "next/headers";
import { checkRateLimit } from "@/lib/rate-limit";
import type { ActionResult } from "@/types/action-result";

export async function subscribeToNewsletter(data: NewsletterInput): Promise<ActionResult<void>> {
  const result = newsletterSchema.safeParse(data);

  if (!result.success) {
    return { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid email address.", fieldErrors: result.error.flatten().fieldErrors } };
  }

  const headerStore = await headers();
  const ip = headerStore.get("x-forwarded-for") ?? "127.0.0.1";
  if (!checkRateLimit(ip, 3, 60000)) { // 3 per minute
    return { ok: false, error: { code: "RATE_LIMITED", message: "Too many requests. Please try again later." } };
  }

  try {
    const payload = await getPayload({ config });
    const email = result.data.email.trim().toLowerCase();
    const existing = await payload.find({
      collection: "subscribers",
      where: { email: { equals: email } },
      depth: 0,
      limit: 1,
      overrideAccess: true,
    });
    if (existing.totalDocs > 0) return { ok: false, error: { code: "DUPLICATE_ENTRY", message: "You are already subscribed!" } };

    const subscriber = await payload.create({
      collection: "subscribers",
      data: { email, source: result.data.source, status: "ACTIVE", subscribedAt: new Date().toISOString() },
      overrideAccess: true,
    });

    try {
      await sendNewsletterConfirmation(subscriber.email);
    } catch (emailError) {
      console.error("Failed to send newsletter confirmation email:", emailError);
    }

    return { ok: true, data: undefined };
  } catch (error) {
    console.error("subscribeToNewsletter error:", { email: result.data.email, error });
    return { ok: false, error: { code: "CREATE_FAILED", message: "Something went wrong. Please try again." } };
  }
}

export async function joinWaitlist(data: WaitlistInput): Promise<ActionResult<void>> {
  const result = waitlistSchema.safeParse(data);

  if (!result.success) {
    return { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid waitlist details provided.", fieldErrors: result.error.flatten().fieldErrors } };
  }

  const headerStore = await headers();
  const ip = headerStore.get("x-forwarded-for") ?? "127.0.0.1";
  if (!checkRateLimit(ip, 3, 60000)) { // 3 per minute
    return { ok: false, error: { code: "RATE_LIMITED", message: "Too many requests. Please try again later." } };
  }

  try {
    const payload = await getPayload({ config });
    const email = result.data.email.trim().toLowerCase();
    const existing = await payload.find({
      collection: "waitlist",
      where: { email: { equals: email } },
      depth: 0,
      limit: 1,
      overrideAccess: true,
    });
    if (existing.totalDocs > 0) return { ok: false, error: { code: "DUPLICATE_ENTRY", message: "You are already on the waitlist!" } };

    const entry = await payload.create({
      collection: "waitlist",
      data: {
        name: result.data.name,
        email,
        role: result.data.role,
      },
      overrideAccess: true,
    });

    try {
      await sendWaitlistConfirmation(entry.email, entry.name ?? undefined);
    } catch (emailError) {
      console.error("Failed to send waitlist confirmation email:", emailError);
    }

    return { ok: true, data: undefined };
  } catch (error) {
    console.error("joinWaitlist error:", { email: result.data.email, error });
    return { ok: false, error: { code: "CREATE_FAILED", message: "Something went wrong. Please try again." } };
  }
}

export async function joinWaitlistSimple(data: SimpleWaitlistInput): Promise<ActionResult<void>> {
  const result = simpleWaitlistSchema.safeParse(data);

  if (!result.success) {
    return { ok: false, error: { code: "VALIDATION_ERROR", message: "Please enter a valid email address.", fieldErrors: result.error.flatten().fieldErrors } };
  }

  const headerStore = await headers();
  const ip = headerStore.get("x-forwarded-for") ?? "127.0.0.1";
  if (!checkRateLimit(ip, 3, 60000)) {
    return { ok: false, error: { code: "RATE_LIMITED", message: "Too many requests. Please try again later." } };
  }

  try {
    const payload = await getPayload({ config });
    const email = result.data.email.trim().toLowerCase();
    const existing = await payload.find({
      collection: "waitlist",
      where: { email: { equals: email } },
      depth: 0,
      limit: 1,
      overrideAccess: true,
    });
    if (existing.totalDocs > 0) return { ok: false, error: { code: "DUPLICATE_ENTRY", message: "You are already on the waitlist!" } };

    const entry = await payload.create({
      collection: "waitlist",
      data: {
        name: "",
        email,
        role: "OTHER",
      },
      overrideAccess: true,
    });

    try {
      await sendWaitlistConfirmation(entry.email, "there");
    } catch (emailError) {
      console.error("Failed to send simple waitlist confirmation email:", emailError);
    }

    return { ok: true, data: undefined };
  } catch (error) {
    console.error("joinWaitlistSimple error:", { email: result.data.email, error });
    return { ok: false, error: { code: "CREATE_FAILED", message: "Something went wrong. Please try again." } };
  }
}

export async function submitInquiry(data: InquiryInput): Promise<ActionResult<void>> {
  const result = inquirySchema.safeParse(data);

  if (!result.success) {
    return { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid inquiry details provided.", fieldErrors: result.error.flatten().fieldErrors } };
  }

  const headerStore = await headers();
  const ip = headerStore.get("x-forwarded-for") ?? "127.0.0.1";
  if (!checkRateLimit(ip, 3, 60000)) { // 3 per minute
    return { ok: false, error: { code: "RATE_LIMITED", message: "Too many requests. Please try again later." } };
  }

  try {
    const payload = await getPayload({ config });
    const inquiry = await payload.create({
      collection: "inquiries",
      data: {
        name: result.data.name,
        email: result.data.email,
        organization: result.data.organization,
        message: result.data.message,
        status: "PENDING",
      },
      overrideAccess: true,
    });

    try {
      await sendInquiryNotification(
        inquiry.name,
        inquiry.email,
        inquiry.organization,
        inquiry.message
      );
    } catch (emailError) {
      console.error("Failed to send inquiry notification email:", emailError);
    }

    return { ok: true, data: undefined };
  } catch (error) {
    console.error("submitInquiry error:", { email: result.data.email, error });
    return { ok: false, error: { code: "CREATE_FAILED", message: "Something went wrong. Please try again." } };
  }
}

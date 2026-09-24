"use server";

import { prisma } from "@/lib/prisma";
import { 
  newsletterSchema, 
  waitlistSchema, 
  simpleWaitlistSchema,
  inquirySchema, 
  NewsletterInput, 
  WaitlistInput,
  SimpleWaitlistInput,
  InquiryInput 
} from "@/lib/validations/conversion";
import { 
  sendNewsletterConfirmation, 
  sendWaitlistConfirmation, 
  sendInquiryNotification 
} from "@/lib/email";
import { Prisma } from "@prisma/client";
import { headers } from "next/headers";
import { checkRateLimit } from "@/lib/rate-limit";

export async function subscribeToNewsletter(data: NewsletterInput) {
  const result = newsletterSchema.safeParse(data);

  if (!result.success) {
    return { success: false, error: "Invalid email address." };
  }

  const headerStore = await headers();
  const ip = headerStore.get("x-forwarded-for") ?? "127.0.0.1";
  if (!checkRateLimit(ip, 3, 60000)) { // 3 per minute
    return { success: false, error: "Too many requests. Please try again later." };
  }

  try {
    const subscriber = await prisma.subscriber.create({
      data: {
        email: result.data.email,
        source: result.data.source,
      },
    });

    // Send confirmation email
    await sendNewsletterConfirmation(subscriber.email);

    return { success: true };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return { success: false, error: "You are already subscribed!" };
      }
    }
    return { success: false, error: "Something went wrong. Please try again." };
  }
}

export async function joinWaitlist(data: WaitlistInput) {
  const result = waitlistSchema.safeParse(data);

  if (!result.success) {
    return { success: false, error: "Invalid waitlist details provided." };
  }

  const headerStore = await headers();
  const ip = headerStore.get("x-forwarded-for") ?? "127.0.0.1";
  if (!checkRateLimit(ip, 3, 60000)) { // 3 per minute
    return { success: false, error: "Too many requests. Please try again later." };
  }

  try {
    const entry = await prisma.waitlistEntry.create({
      data: {
        name: result.data.name,
        email: result.data.email,
        role: result.data.role,
      },
    });

    // Send confirmation email
    await sendWaitlistConfirmation(entry.email, entry.name);

    return { success: true };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return { success: false, error: "You are already on the waitlist!" };
      }
    }
    return { success: false, error: "Something went wrong. Please try again." };
  }
}

export async function joinWaitlistSimple(data: SimpleWaitlistInput) {
  const result = simpleWaitlistSchema.safeParse(data);

  if (!result.success) {
    return { success: false, error: "Please enter a valid email address." };
  }

  const headerStore = await headers();
  const ip = headerStore.get("x-forwarded-for") ?? "127.0.0.1";
  if (!checkRateLimit(ip, 3, 60000)) {
    return { success: false, error: "Too many requests. Please try again later." };
  }

  try {
    const entry = await prisma.waitlistEntry.create({
      data: {
        name: "",
        email: result.data.email,
        role: "OTHER",
      },
    });

    await sendWaitlistConfirmation(entry.email, "there");

    return { success: true };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return { success: false, error: "You are already on the waitlist!" };
      }
    }
    return { success: false, error: "Something went wrong. Please try again." };
  }
}

export async function submitInquiry(data: InquiryInput) {
  const result = inquirySchema.safeParse(data);

  if (!result.success) {
    return { success: false, error: "Invalid inquiry details provided." };
  }

  const headerStore = await headers();
  const ip = headerStore.get("x-forwarded-for") ?? "127.0.0.1";
  if (!checkRateLimit(ip, 3, 60000)) { // 3 per minute
    return { success: false, error: "Too many requests. Please try again later." };
  }

  try {
    const inquiry = await prisma.inquiry.create({
      data: {
        name: result.data.name,
        email: result.data.email,
        organization: result.data.organization,
        message: result.data.message,
      },
    });

    // Send notification to the internal team
    await sendInquiryNotification(
      inquiry.name,
      inquiry.email,
      inquiry.organization,
      inquiry.message
    );

    return { success: true };
  } catch {
    return { success: false, error: "Something went wrong. Please try again." };
  }
}

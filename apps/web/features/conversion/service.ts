/**
 * features/conversion/service.ts
 *
 * Pure data operations — deduplicate-then-create.
 * Never sends email (that happens in afterChange hooks on each collection).
 * Never calls checkRateLimit (the action layer does that).
 */
import { getPayload } from "payload";
import config from "@/payload.config";
import type { NewsletterInput, WaitlistInput, SimpleWaitlistInput, InquiryInput } from "./schemas";

async function getClient() {
  return getPayload({ config });
}

export async function createSubscriber(
  data: NewsletterInput,
): Promise<{ created: true } | { duplicate: true } | { error: string }> {
  const payload = await getClient();
  const email = data.email.trim().toLowerCase();
  const existing = await payload.find({
    collection: "subscribers",
    where: { email: { equals: email } },
    depth: 0,
    limit: 1,
    overrideAccess: true,
  });
  if (existing.totalDocs > 0) return { duplicate: true };
  await payload.create({
    collection: "subscribers",
    data: { email, source: data.source, status: "ACTIVE", subscribedAt: new Date().toISOString() },
    overrideAccess: true,
  });
  return { created: true };
}

export async function createWaitlistEntry(
  data: WaitlistInput | SimpleWaitlistInput,
): Promise<{ created: true } | { duplicate: true } | { error: string }> {
  const payload = await getClient();
  const email = data.email.trim().toLowerCase();
  const existing = await payload.find({
    collection: "waitlist",
    where: { email: { equals: email } },
    depth: 0,
    limit: 1,
    overrideAccess: true,
  });
  if (existing.totalDocs > 0) return { duplicate: true };
  const name = "name" in data ? data.name : "";
  const role = "role" in data ? data.role : "OTHER";
  const source = "source" in data ? data.source : undefined;
  await payload.create({
    collection: "waitlist",
    data: { name, email, role, source },
    overrideAccess: true,
  });
  return { created: true };
}

export async function createInquiry(
  data: InquiryInput,
): Promise<{ created: true } | { error: string }> {
  const payload = await getClient();
  await payload.create({
    collection: "inquiries",
    data: {
      name: data.name,
      email: data.email,
      organization: data.organization,
      message: data.message,
      status: "PENDING",
    },
    overrideAccess: true,
  });
  return { created: true };
}


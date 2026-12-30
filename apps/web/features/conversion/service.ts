/**
 * features/conversion/service.ts
 *
 * Pure data operations — deduplicate-then-create, with opt-in preference sync.
 * Re-subscribing restores ONLY the chosen type and never reports "already subscribed"
 * to someone who had previously opted out or unsubscribed.
 * Never sends email directly (that happens in afterChange hooks on each collection).
 * Never calls checkRateLimit (the action layer does that).
 */
import { getPayload } from "payload";
import config from "@/payload.config";
import { normalizeEmail } from "@/lib/email/types";
import { getEmailPreference, recordOptIn } from "@/lib/email/preferences";
import type { NewsletterInput, WaitlistInput, SimpleWaitlistInput, InquiryInput } from "./schemas";

async function getClient() {
  return getPayload({ config });
}

export async function createSubscriber(
  data: NewsletterInput,
): Promise<{ created: true } | { duplicate: true } | { error: string }> {
  const payload = await getClient();
  const email = normalizeEmail(data.email);
  const source = data.source ?? "newsletter";
  const nowIso = new Date().toISOString();

  const [existing, pref] = await Promise.all([
    payload.find({
      collection: "subscribers",
      where: { email: { equals: email } },
      depth: 0,
      limit: 1,
      overrideAccess: true,
    }),
    getEmailPreference(payload, email),
  ]);

  const doc = existing.docs[0];
  if (doc) {
    const isOptedOut =
      doc.status === "UNSUBSCRIBED" ||
      pref?.unsubscribedAll === true ||
      pref?.newsletter?.status === "opted_out";

    if (!isOptedOut) return { duplicate: true };

    await recordOptIn(payload, email, "newsletter", source);
    await payload.update({
      collection: "subscribers",
      id: doc.id,
      data: {
        status: "ACTIVE",
        source,
        subscribedAt: nowIso,
        unsubscribedAt: null,
      },
      context: { sendResubscribeEmail: true },
      overrideAccess: true,
    });
    return { created: true };
  }

  await recordOptIn(payload, email, "newsletter", source);
  await payload.create({
    collection: "subscribers",
    data: { email, source, status: "ACTIVE", subscribedAt: nowIso },
    overrideAccess: true,
  });
  return { created: true };
}

export async function createWaitlistEntry(
  data: WaitlistInput | SimpleWaitlistInput,
): Promise<{ created: true } | { duplicate: true } | { error: string }> {
  const payload = await getClient();
  const email = normalizeEmail(data.email);
  const name = "name" in data ? data.name : "";
  const role = "role" in data ? data.role : "OTHER";
  const source = "source" in data ? data.source : undefined;
  const chosenType = source === "pricing" ? "pricing" : "launch";

  const [existing, pref] = await Promise.all([
    payload.find({
      collection: "waitlist",
      where: { email: { equals: email } },
      depth: 0,
      limit: 1,
      overrideAccess: true,
    }),
    getEmailPreference(payload, email),
  ]);

  const doc = existing.docs[0];
  if (doc) {
    const isOptedOut =
      pref?.unsubscribedAll === true ||
      pref?.[chosenType]?.status === "opted_out";
    const upgradingToPricing = source === "pricing" && doc.source !== "pricing";

    if (!isOptedOut && !upgradingToPricing) return { duplicate: true };

    await recordOptIn(payload, email, chosenType, source ?? "waitlist");
    await payload.update({
      collection: "waitlist",
      id: doc.id,
      data: {
        ...(name ? { name } : {}),
        ...(upgradingToPricing ? { source: "pricing" } : {}),
      },
      context: { sendResubscribeEmail: true },
      overrideAccess: true,
    });
    return { created: true };
  }

  await recordOptIn(payload, email, chosenType, source ?? "waitlist");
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

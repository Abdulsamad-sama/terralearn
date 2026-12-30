import type { Payload } from "payload";
import {
  EMAIL_TYPES,
  buildResubscribePreferencePatch,
  isEligibleForEmailType,
  normalizeEmail,
  type AudienceMembership,
  type BroadcastType,
  type EmailPreferenceRecord,
  type EmailType,
} from "./types";
import { accountEmails } from "./internal";

function toPreferenceRecord(doc: unknown): EmailPreferenceRecord | null {
  if (!doc || typeof doc !== "object") return null;
  const record = doc as EmailPreferenceRecord;
  if (typeof record.email !== "string") return null;
  return record;
}

export async function getEmailPreference(
  payload: Payload,
  rawEmail: string,
): Promise<(EmailPreferenceRecord & { id: number }) | null> {
  const email = normalizeEmail(rawEmail);
  const result = await payload.find({
    collection: "email-preferences",
    where: { email: { equals: email } },
    depth: 0,
    limit: 1,
    overrideAccess: true,
  });
  const doc = result.docs[0];
  if (!doc || typeof doc.id !== "number") return null;
  return { ...doc, id: doc.id, email };
}

export async function upsertEmailPreference(
  payload: Payload,
  rawEmail: string,
  patch: Omit<Partial<EmailPreferenceRecord>, "id" | "email">,
): Promise<EmailPreferenceRecord & { id: number }> {
  const email = normalizeEmail(rawEmail);
  const existing = await getEmailPreference(payload, email);
  if (existing) {
    const updated = await payload.update({
      collection: "email-preferences",
      id: existing.id,
      data: patch,
      depth: 0,
      overrideAccess: true,
    });
    return { ...updated, id: updated.id, email };
  }
  const created = await payload.create({
    collection: "email-preferences",
    data: {
      newsletter: { status: "unset" },
      launch: { status: "unset" },
      pricing: { status: "unset" },
      announcements: { status: "unset" },
      email,
      ...patch,
    },
    depth: 0,
    overrideAccess: true,
  });
  return { ...created, id: created.id, email };
}

/**
 * Unsubscribes an email from either a single `type` or all broadcast emails.
 * Idempotent: repeating the same unsubscribe leaves state consistent.
 */
export async function unsubscribeEmail(
  payload: Payload,
  rawEmail: string,
  scope: "type" | "all",
  type?: EmailType,
  source = "unsubscribe_link",
): Promise<void> {
  const email = normalizeEmail(rawEmail);
  const nowIso = new Date().toISOString();

  if (scope === "all") {
    await upsertEmailPreference(payload, email, {
      unsubscribedAll: true,
      unsubscribedAllAt: nowIso,
      unsubscribedAllSource: source,
    });
  } else if (type) {
    await upsertEmailPreference(payload, email, {
      [type]: {
        status: "opted_out",
        updatedAt: nowIso,
        source,
      },
    });
  } else {
    throw new Error("A valid email type is required when scope is 'type'.");
  }

  // Keep legacy `subscribers.status` in sync when opting out of newsletter or all.
  if (scope === "all" || type === "newsletter") {
    const subs = await payload.find({
      collection: "subscribers",
      where: { email: { equals: email } },
      depth: 0,
      limit: 1,
      overrideAccess: true,
    });
    const sub = subs.docs[0];
    if (sub && sub.status !== "UNSUBSCRIBED") {
      await payload.update({
        collection: "subscribers",
        id: sub.id,
        data: { status: "UNSUBSCRIBED", unsubscribedAt: nowIso },
        overrideAccess: true,
      });
    }
  }
}

/**
 * Records a bounce or spam complaint from Resend, stopping all future broadcasts.
 * Idempotent.
 */
export async function suppressEmail(
  payload: Payload,
  rawEmail: string,
  reason: "bounced" | "complained",
): Promise<void> {
  const email = normalizeEmail(rawEmail);
  const existing = await getEmailPreference(payload, email);
  if (existing?.suppressed === true && existing.suppressedReason === reason) return;
  await upsertEmailPreference(payload, email, {
    suppressed: true,
    suppressedReason: reason,
    suppressedAt: new Date().toISOString(),
  });
}

/**
 * Opts an email back into ONLY the specified `type`.
 */
export async function recordOptIn(
  payload: Payload,
  rawEmail: string,
  type: EmailType,
  source: string,
): Promise<void> {
  const email = normalizeEmail(rawEmail);
  const existing = await getEmailPreference(payload, email);
  const patch = buildResubscribePreferencePatch(existing, type, source, new Date().toISOString());
  await upsertEmailPreference(payload, email, patch);
}

async function fetchAllDocs(
  payload: Payload,
  collection: "subscribers" | "waitlist" | "email-preferences",
): Promise<Array<Record<string, unknown>>> {
  const docs: Array<Record<string, unknown>> = [];
  let page = 1;
  let hasNextPage = true;
  while (hasNextPage) {
    const res = await payload.find({
      collection,
      depth: 0,
      limit: 500,
      page,
      overrideAccess: true,
    });
    for (const doc of res.docs) {
      if (doc && typeof doc === "object") docs.push(doc as unknown as Record<string, unknown>);
    }
    hasNextPage = res.hasNextPage;
    page += 1;
  }
  return docs;
}

/**
 * Returns a boolean map of each EmailType for preference management UIs
 * (e.g., /unsubscribe?manage=1 and apps/learn /profile).
 */
export async function getPreferenceFlags(
  payload: Payload,
  rawEmail: string,
): Promise<Record<EmailType, boolean>> {
  const email = normalizeEmail(rawEmail);
  const [pref, subs, waitlist] = await Promise.all([
    getEmailPreference(payload, email),
    payload.find({
      collection: "subscribers",
      where: { email: { equals: email } },
      depth: 0,
      limit: 1,
      overrideAccess: true,
    }),
    payload.find({
      collection: "waitlist",
      where: { email: { equals: email } },
      depth: 0,
      limit: 1,
      overrideAccess: true,
    }),
  ]);

  const sub = subs.docs[0];
  const wl = waitlist.docs[0];
  const membership: AudienceMembership = {
    isActiveSubscriber: sub?.status === "ACTIVE",
    isWaitlist: Boolean(wl),
    isPricingWaitlist: wl?.source === "pricing",
  };

  return Object.fromEntries(
    EMAIL_TYPES.map((type) => [type, isEligibleForEmailType(type, pref, membership)]),
  ) as Record<EmailType, boolean>;
}

/**
 * Saves the ticked email types from a preference management UI.
 * If none are selected, unsubscribes from all broadcast lists.
 */
export async function savePreferences(
  payload: Payload,
  rawEmail: string,
  wanted: readonly string[],
  source = "manage_preferences",
): Promise<void> {
  const email = normalizeEmail(rawEmail);
  const nowIso = new Date().toISOString();
  const wantedSet = new Set(wanted);
  const onTypes = EMAIL_TYPES.filter((type) => wantedSet.has(type));

  if (onTypes.length === 0) {
    await unsubscribeEmail(payload, email, "all", undefined, source);
    return;
  }

  const patch: Omit<Partial<EmailPreferenceRecord>, "id" | "email"> = {
    unsubscribedAll: false,
    unsubscribedAllAt: null,
    unsubscribedAllSource: null,
  };
  for (const type of EMAIL_TYPES) {
    patch[type] = {
      status: wantedSet.has(type) ? "opted_in" : "opted_out",
      updatedAt: nowIso,
      source,
    };
  }
  await upsertEmailPreference(payload, email, patch);

  const subs = await payload.find({
    collection: "subscribers",
    where: { email: { equals: email } },
    depth: 0,
    limit: 1,
    overrideAccess: true,
  });
  const sub = subs.docs[0];
  if (sub) {
    const nextStatus = wantedSet.has("newsletter") ? "ACTIVE" : "UNSUBSCRIBED";
    if (sub.status !== nextStatus) {
      await payload.update({
        collection: "subscribers",
        id: sub.id,
        data: {
          status: nextStatus,
          ...(nextStatus === "UNSUBSCRIBED" ? { unsubscribedAt: nowIso } : { unsubscribedAt: null }),
        },
        overrideAccess: true,
      });
    }
  }
}

/**
 * Computes the current eligible recipient emails for a given broadcast type.
 * Always re-evaluates `email-preferences` (opt-outs, unsubscribedAll, suppressed).
 * For `policy` notices, adult account holders from apps/learn are always included,
 * plus active subscribers and waitlist entries who have not unsubscribed from all or been suppressed.
 */
export async function getEligibleRecipients(
  payload: Payload,
  type: BroadcastType,
): Promise<string[]> {
  if (type === "policy") {
    const [accounts, subscribers, waitlist, preferences] = await Promise.all([
      accountEmails(),
      fetchAllDocs(payload, "subscribers"),
      fetchAllDocs(payload, "waitlist"),
      fetchAllDocs(payload, "email-preferences"),
    ]);

    const prefByEmail = new Map<string, EmailPreferenceRecord>();
    for (const raw of preferences) {
      const pref = toPreferenceRecord(raw);
      if (pref) prefByEmail.set(normalizeEmail(pref.email), pref);
    }

    const eligible = new Set<string>(accounts.map(normalizeEmail).filter(Boolean));
    for (const doc of [...subscribers, ...waitlist]) {
      if (typeof doc.email !== "string") continue;
      if ("status" in doc && doc.status !== "ACTIVE") continue;
      const email = normalizeEmail(doc.email);
      const pref = prefByEmail.get(email);
      if (pref?.suppressed === true || pref?.unsubscribedAll === true) continue;
      eligible.add(email);
    }
    return [...eligible].sort();
  }

  const [subscribers, waitlist, preferences] = await Promise.all([
    fetchAllDocs(payload, "subscribers"),
    fetchAllDocs(payload, "waitlist"),
    fetchAllDocs(payload, "email-preferences"),
  ]);

  const prefByEmail = new Map<string, EmailPreferenceRecord>();
  for (const raw of preferences) {
    const pref = toPreferenceRecord(raw);
    if (pref) prefByEmail.set(normalizeEmail(pref.email), pref);
  }

  const membershipByEmail = new Map<string, AudienceMembership>();
  const ensureMembership = (email: string): AudienceMembership => {
    const existing = membershipByEmail.get(email);
    if (existing) return existing;
    const created: AudienceMembership = {
      isActiveSubscriber: false,
      isWaitlist: false,
      isPricingWaitlist: false,
    };
    membershipByEmail.set(email, created);
    return created;
  };

  for (const sub of subscribers) {
    if (typeof sub.email !== "string") continue;
    const email = normalizeEmail(sub.email);
    const m = ensureMembership(email);
    if (sub.status === "ACTIVE") m.isActiveSubscriber = true;
  }

  for (const entry of waitlist) {
    if (typeof entry.email !== "string") continue;
    const email = normalizeEmail(entry.email);
    const m = ensureMembership(email);
    m.isWaitlist = true;
    if (entry.source === "pricing") m.isPricingWaitlist = true;
  }

  // Include explicit opt-ins stored directly on email-preferences as well.
  for (const [email] of prefByEmail) {
    ensureMembership(email);
  }

  const eligible: string[] = [];
  for (const [email, membership] of membershipByEmail) {
    const pref = prefByEmail.get(email);
    if (isEligibleForEmailType(type, pref, membership)) {
      eligible.push(email);
    }
  }

  return eligible.sort();
}


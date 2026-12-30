/**
 * lib/email/types.ts
 *
 * Shared types and labels for TerraLearn broadcast email types and preferences.
 */

export const EMAIL_TYPES = ["newsletter", "launch", "pricing", "announcements"] as const;
export type EmailType = (typeof EMAIL_TYPES)[number];

/** Policy notices are service messages: they are not a list anyone joins or leaves. */
export type BroadcastType = EmailType | "policy";

export const EMAIL_TYPE_LABELS: Record<BroadcastType, string> = {
  newsletter: "Newsletter",
  launch: "Launch updates",
  pricing: "Offers and pricing",
  announcements: "Announcements",
  policy: "Policy update",
};

export const EMAIL_TYPE_DESCRIPTIONS: Record<EmailType, string> = {
  newsletter: "Stories, new releases, and updates from TerraLearn.",
  launch: "Updates when new programs and learning features launch.",
  pricing: "Advance notice before paid features start, plus pricing offers.",
  announcements: "Occasional important news and announcements for subscribers.",
};

export function isEmailType(value: unknown): value is EmailType {
  return typeof value === "string" && (EMAIL_TYPES as readonly string[]).includes(value);
}

export function isBroadcastType(value: unknown): value is BroadcastType {
  return value === "policy" || isEmailType(value);
}

export type PreferenceStatus = "unset" | "opted_in" | "opted_out";

export interface TypePreference {
  status: PreferenceStatus;
  updatedAt?: string | null;
  source?: string | null;
}

export interface EmailPreferenceRecord {
  id?: number;
  email: string;
  newsletter?: TypePreference;
  launch?: TypePreference;
  pricing?: TypePreference;
  announcements?: TypePreference;
  unsubscribedAll?: boolean | null;
  unsubscribedAllAt?: string | null;
  unsubscribedAllSource?: string | null;
  suppressed?: boolean | null;
  suppressedReason?: "bounced" | "complained" | null;
  suppressedAt?: string | null;
}

export interface AudienceMembership {
  isActiveSubscriber: boolean;
  isWaitlist: boolean;
  isPricingWaitlist: boolean;
}

/**
 * Normalizes an email address for deduplication and lookups.
 */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * Determines whether a recipient should receive a broadcast of `type`.
 *
 * Rules:
 * - Bounced or complained addresses (`suppressed`) are never sent.
 * - `unsubscribedAll` blocks every broadcast type.
 * - Explicit `opted_out` for `type` blocks that type.
 * - Otherwise, eligibility follows the user's explicit opt-in or their source table membership:
 *   - newsletter: active subscriber
 *   - launch: waitlist member
 *   - pricing: waitlist member with source === "pricing"
 *   - announcements: active subscriber who has not opted out
 */
export function isEligibleForEmailType(
  type: EmailType,
  pref: EmailPreferenceRecord | null | undefined,
  membership: AudienceMembership,
): boolean {
  if (pref?.suppressed === true) return false;
  if (pref?.unsubscribedAll === true) return false;

  const status = pref?.[type]?.status ?? "unset";
  if (status === "opted_out") return false;
  if (status === "opted_in") return true;

  switch (type) {
    case "newsletter":
      return membership.isActiveSubscriber;
    case "launch":
      return membership.isWaitlist;
    case "pricing":
      return membership.isPricingWaitlist;
    case "announcements":
      return membership.isActiveSubscriber;
  }
}

/**
 * Computes the preference update when a user re-subscribes to a single `type`.
 * Restores ONLY that chosen type. If the user had previously unsubscribed from
 * all emails, other types that were `unset` (not explicitly opted in) are
 * pinned to `opted_out` so clearing `unsubscribedAll` never re-enables them.
 */
export function buildResubscribePreferencePatch(
  existing: EmailPreferenceRecord | null | undefined,
  type: EmailType,
  source: string,
  nowIso: string,
): Omit<Partial<EmailPreferenceRecord>, "id" | "email"> {
  const wasUnsubscribedAll = existing?.unsubscribedAll === true;
  const patch: Omit<Partial<EmailPreferenceRecord>, "id" | "email"> = {
    [type]: {
      status: "opted_in" as const,
      updatedAt: nowIso,
      source,
    },
  };

  if (wasUnsubscribedAll) {
    patch.unsubscribedAll = false;
    patch.unsubscribedAllAt = null;
    patch.unsubscribedAllSource = null;

    for (const other of EMAIL_TYPES) {
      if (other === type) continue;
      const otherStatus = existing?.[other]?.status ?? "unset";
      if (otherStatus !== "opted_in") {
        patch[other] = {
          status: "opted_out",
          updatedAt: existing?.[other]?.updatedAt ?? nowIso,
          source: existing?.[other]?.source ?? "unsubscribed_all",
        };
      }
    }
  }

  return patch;
}


/**
 * lib/email/index.ts
 *
 * Public API for all TerraLearn transactional emails and Payload email adapter.
 * Import from "@/lib/email" — never import send.ts, templates.ts, or adapter.ts directly.
 */

export { sendEmail, sendEmailBatch, RESEND_BATCH_LIMIT } from "./send";
export type { BatchEmailMessage, BatchEmailResult } from "./send";
export {
  createPayloadEmailAdapter,
  buildPasswordResetEmail,
  buildUserInvitationEmail,
  type UserInvitationEmailParams,
  type MailContent,
} from "./adapter";
export {
  EMAIL_TYPES,
  EMAIL_TYPE_LABELS,
  EMAIL_TYPE_DESCRIPTIONS,
  isEmailType,
  normalizeEmail,
  isEligibleForEmailType,
  buildResubscribePreferencePatch,
  type EmailType,
  type PreferenceStatus,
  type TypePreference,
  type EmailPreferenceRecord,
  type AudienceMembership,
} from "./types";
export {
  createUnsubscribeToken,
  verifyUnsubscribeToken,
  buildUnsubscribeUrl,
  buildUnsubscribeHeaders,
  type UnsubscribeClaims,
} from "./unsubscribe";
export { lexicalToEmailHtml, escapeHtml } from "./lexical-to-html";

import { sendEmail, getRequiredEnv } from "./send";
import { buildUnsubscribeHeaders, buildUnsubscribeUrl } from "./unsubscribe";
import {
  broadcastEmail,
  waitlistEmail,
  newsletterEmail,
  verificationEmail,
  welcomeEmail,
  loginEmail,
  passwordResetEmail,
  inquiryNotificationEmail,
} from "./templates";

export { broadcastEmail };
export type {
  BroadcastEmailParams,
  WaitlistEmailParams,
  NewsletterEmailParams,
  VerificationEmailParams,
  WelcomeEmailParams,
  LoginEmailParams,
  PasswordResetEmailParams,
  InquiryNotificationParams,
} from "./templates";

function tryUnsubscribeMeta(email: string, type: "newsletter" | "launch" | "pricing" | "announcements") {
  try {
    return {
      unsubscribeUrl: buildUnsubscribeUrl(email, type),
      headers: buildUnsubscribeHeaders(email, type),
    };
  } catch (err) {
    console.error("[email] Could not build unsubscribe link/headers:", err);
    return { unsubscribeUrl: undefined, headers: undefined };
  }
}

// ---------------------------------------------------------------------------
// Marketing / opt-in confirmation senders (include signed unsubscribe link & RFC 8058 headers)
// ---------------------------------------------------------------------------

export async function sendWaitlistConfirmation(
  email: string,
  name?: string,
  options?: { source?: string },
) {
  const emailType = options?.source === "pricing" ? "pricing" : "launch";
  const { unsubscribeUrl, headers } = tryUnsubscribeMeta(email, emailType);
  return sendEmail({
    to: email,
    subject: emailType === "pricing" ? "Your TerraLearn pricing updates and 25% offer" : "You're on the TerraLearn waitlist 🎉",
    html: waitlistEmail({ name, unsubscribeUrl, emailType }),
    ...(headers ? { headers } : {}),
  });
}

export async function sendNewsletterConfirmation(email: string) {
  const { unsubscribeUrl, headers } = tryUnsubscribeMeta(email, "newsletter");
  return sendEmail({
    to: email,
    subject: "Welcome to the TerraLearn newsletter",
    html: newsletterEmail({ email, unsubscribeUrl }),
    ...(headers ? { headers } : {}),
  });
}

// ---------------------------------------------------------------------------
// Account & internal senders (NO unsubscribe link, NO List-Unsubscribe headers)
// ---------------------------------------------------------------------------

export async function sendVerificationEmail(email: string, name: string, verificationUrl: string) {
  return sendEmail({
    to: email,
    subject: "Verify your TerraLearn email address",
    html: verificationEmail({ name, verificationUrl }),
  });
}

export async function sendWelcomeEmail(email: string, name?: string) {
  return sendEmail({
    to: email,
    subject: "Welcome to TerraLearn",
    html: welcomeEmail({ name }),
  });
}

export async function sendLoginEmail(email: string, name?: string, loginTime?: string) {
  const time = loginTime || new Date().toLocaleString();
  return sendEmail({
    to: email,
    subject: "New login to your TerraLearn account",
    html: loginEmail({ name, loginTime: time }),
  });
}

export async function sendPasswordResetEmail(email: string, name: string, resetUrl: string) {
  return sendEmail({
    to: email,
    subject: "Reset your TerraLearn password",
    html: passwordResetEmail({ name, resetUrl }),
  });
}

/**
 * Internal notification sent to the team when a school/org submits an inquiry.
 * replyTo is set to the visitor's email so clicking Reply goes directly to them.
 */
export async function sendInquiryNotification(
  name: string,
  email: string,
  organization: string,
  message: string,
  category?: string,
) {
  return sendEmail({
    to: getRequiredEnv("INQUIRY_EMAIL"),
    replyTo: email,
    subject: category ? `${category}: ${name}` : `New Partner Inquiry from ${organization}`,
    html: inquiryNotificationEmail({ name, email, organization, message, category }),
  });
}

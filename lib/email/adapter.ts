import "server-only";

import { resendAdapter } from "@payloadcms/email-resend";
import type { Payload } from "payload";
import { env } from "@/lib/env";
import { adminPath } from "@/lib/cms/routes";

export type MailContent = { subject: string; html: string };

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function passwordResetUrl(token: string): string {
  const baseUrl = env.NEXT_PUBLIC_SERVER_URL;
  return `${baseUrl}${adminPath(`/reset/${encodeURIComponent(token)}`)}`;
}

export function buildPasswordResetEmail(token: string | undefined): MailContent {
  if (!token) {
    return {
      subject: "Reset your TerraLearn CMS password",
      html: "<p>Use the password reset link requested for your account.</p>",
    };
  }

  const link = escapeHtml(passwordResetUrl(token));
  return {
    subject: "Reset your TerraLearn CMS password",
    html: `<p>A password reset was requested for your TerraLearn CMS account.</p><p><a href="${link}">Reset your password</a></p><p>If you did not request this change, you can ignore this email.</p>`,
  };
}

export function buildUserInvitationEmail(token: string): MailContent {
  const link = escapeHtml(passwordResetUrl(token));
  return {
    subject: "Set your TerraLearn CMS password",
    html: `<p>A TerraLearn administrator invited you to the CMS.</p><p><a href="${link}">Set your password</a></p><p>If you did not expect this invitation, you can ignore this email.</p>`,
  };
}

export async function sendUserInvitation(payload: Payload, email: string): Promise<void> {
  const token = await payload.forgotPassword({
    collection: "users",
    data: { email },
    disableEmail: true,
    overrideAccess: true,
  });
  if (!token) throw new Error("Payload did not create a password-reset token.");

  await payload.sendEmail({ to: email, ...buildUserInvitationEmail(token) });
}

function senderFromEnvironment(): { address: string; name: string } {
  const value = env.EMAIL_FROM.trim();
  const match = /^([^<>]+)\s*<([^<>]+)>$/.exec(value);
  const name = match?.[1]?.trim().replace(/^"|"$/g, "");
  const address = match?.[2]?.trim();
  if (!name || !address) {
    throw new Error("EMAIL_FROM must use the format Display Name <email-address>.");
  }
  return { address, name };
}

export function createPayloadEmailAdapter() {
  const sender = senderFromEnvironment();
  return resendAdapter({
    apiKey: env.RESEND_API_KEY,
    defaultFromAddress: sender.address,
    defaultFromName: sender.name,
  });
}


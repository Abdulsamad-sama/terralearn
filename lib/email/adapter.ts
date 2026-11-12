import "server-only";

import { resendAdapter } from "@payloadcms/email-resend";
import { env } from "@/lib/env";
import { adminPath } from "@/lib/cms/routes";

export type MailContent = { subject: string; html: string; text?: string };

export type UserInvitationEmailParams = {
  name: string;
  roleName: string;
  invitedBy: string;
  email: string;
  token: string;
  expiresInHours: number;
};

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

export function buildUserInvitationEmail({
  name,
  roleName,
  invitedBy,
  email,
  token,
  expiresInHours,
}: UserInvitationEmailParams): { subject: string; html: string; text: string } {
  const baseUrl = env.NEXT_PUBLIC_SERVER_URL;
  const setPasswordUrl = `${baseUrl}${adminPath(`/reset/${encodeURIComponent(token)}`)}`;
  const loginUrl = `${baseUrl}${adminPath("/login")}`;

  const safeName = escapeHtml(name);
  const safeRoleName = escapeHtml(roleName);
  const safeInvitedBy = escapeHtml(invitedBy);
  const safeEmail = escapeHtml(email);
  const safeSetPasswordUrl = escapeHtml(setPasswordUrl);
  const safeLoginUrl = escapeHtml(loginUrl);

  const subject = "You're invited to the TerraLearn CMS";

  const html = [
    `<p>Hello ${safeName},</p>`,
    `<p>${safeInvitedBy} invited you to join the TerraLearn CMS as ${safeRoleName}.</p>`,
    `<p><a href="${safeSetPasswordUrl}">Set your password</a></p>`,
    `<p>${safeSetPasswordUrl}</p>`,
    `<p>This link works once and expires in ${expiresInHours} hours.</p>`,
    `<p>After setting your password, sign in at <a href="${safeLoginUrl}">${safeLoginUrl}</a> with your email address (${safeEmail}).</p>`,
    `<p>If the link has expired, open the sign-in page and choose Forgot password.</p>`,
    `<p>If you did not expect this invitation, ignore this email.</p>`,
  ].join("");

  const text = [
    `Hello ${name},`,
    "",
    `${invitedBy} invited you to join the TerraLearn CMS as ${roleName}.`,
    "",
    `Set your password: ${setPasswordUrl}`,
    `${setPasswordUrl}`,
    "",
    `This link works once and expires in ${expiresInHours} hours.`,
    "",
    `After setting your password, sign in at ${loginUrl} with your email address (${email}).`,
    "",
    "If the link has expired, open the sign-in page and choose Forgot password.",
    "",
    "If you did not expect this invitation, ignore this email.",
  ].join("\n");

  return { subject, html, text };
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

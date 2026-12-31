import { escapeHtml } from "./lexical-to-html";
import { EMAIL_TYPE_LABELS, type BroadcastType, type EmailType } from "./types";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://terralearn.org";
const CURRENT_YEAR = new Date().getFullYear();

interface LayoutOptions {
  previewText?: string;
  unsubscribeUrl?: string | null;
  manageUrl?: string;
  siteUrl?: string;
  reason?: string;
  emailType?: BroadcastType;
}

/**
 * Shared outer shell — every TerraLearn email uses this wrapper.
 * Inner content is injected via `body`.
 * Unsubscribe/manage footer is rendered ONLY when `unsubscribeUrl` or `manageUrl`
 * is passed (broadcasts, newsletter welcome, and waitlist confirmation — never account emails).
 */
function layout(body: string, options?: LayoutOptions): string {
  const preheader = options?.previewText?.trim()
    ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${escapeHtml(options.previewText.trim())}</div>`
    : "";

  const links: string[] = [];
  if (options?.siteUrl) {
    links.push(`<a href="${escapeHtml(options.siteUrl)}/privacy" style="color:#5f6b66;text-decoration:underline;">Privacy Policy</a>`);
  }
  if (options?.manageUrl) {
    links.push(`<a href="${escapeHtml(options.manageUrl)}" style="color:#5f6b66;text-decoration:underline;">Manage email settings</a>`);
  }
  if (options?.unsubscribeUrl) {
    links.push(`<a href="${escapeHtml(options.unsubscribeUrl)}" style="color:#31584b;text-decoration:underline;">Unsubscribe</a>`);
  }

  const reasonText =
    options?.reason ??
    (options?.emailType
      ? `You are receiving this because you signed up for ${EMAIL_TYPE_LABELS[options.emailType]}.`
      : "You are receiving this from TerraLearn.");

  const footerLinks =
    links.length > 0
      ? `<p style="text-align:center;color:#7b8580;font-size:12px;line-height:1.5;margin-top:16px;">
        ${escapeHtml(reasonText)}<br />
        ${links.join(" &nbsp;|&nbsp; ")}
      </p>`
      : "";

  return `
<div style="margin:0;padding:0;background:#f6f8f7;font-family:Arial,Helvetica,sans-serif;color:#17211d;">
  ${preheader}
  <div style="max-width:600px;margin:0 auto;padding:40px 20px;">
    <div style="background:#ffffff;border-radius:12px;padding:40px 32px;">
      ${body}
    </div>
    ${footerLinks}
    <p style="text-align:center;color:#7b8580;font-size:12px;margin-top:24px;">
      &copy; ${CURRENT_YEAR} TerraLearn. All rights reserved.
    </p>
  </div>
</div>`.trim();
}

/** Pill-style CTA button. */
function button(label: string, href: string): string {
  return `
<div style="margin:32px 0;">
  <a href="${href}"
     style="display:inline-block;background:#111827;color:#ffffff;
            text-decoration:none;padding:13px 22px;border-radius:8px;
            font-size:15px;">
    ${label}
  </a>
</div>`.trim();
}

/** Muted helper text (e.g. security disclaimers). */
function note(text: string): string {
  return `<p style="font-size:14px;line-height:1.6;color:#68736e;">${text}</p>`;
}

function p(text: string): string {
  return `<p style="font-size:16px;line-height:1.7;">${text}</p>`;
}

function h1(text: string): string {
  return `<h1 style="margin:0 0 24px;font-size:28px;line-height:1.2;">${text}</h1>`;
}

function sign(): string {
  return p("Best,<br>The TerraLearn Team");
}

// ---------------------------------------------------------------------------
// Templates
// ---------------------------------------------------------------------------

export interface BroadcastEmailParams {
  subject: string;
  previewText?: string | null;
  bodyHtml: string;
  topBannerHtml?: string;
  bottomBannerHtml?: string;
  unsubscribeUrl?: string | null;
  manageUrl?: string;
  siteUrl?: string;
  reason?: string;
  emailType: BroadcastType;
}

export function broadcastEmail({
  previewText,
  bodyHtml,
  topBannerHtml = "",
  bottomBannerHtml = "",
  unsubscribeUrl,
  manageUrl,
  siteUrl,
  reason,
  emailType,
}: BroadcastEmailParams): string {
  return layout(`${topBannerHtml}${bodyHtml}${bottomBannerHtml}`, {
    previewText: previewText ?? undefined,
    unsubscribeUrl,
    manageUrl,
    siteUrl,
    reason,
    emailType,
  });
}

export interface WaitlistEmailParams {
  name?: string;
  unsubscribeUrl?: string;
  emailType?: EmailType;
}
export function waitlistEmail({ name, unsubscribeUrl, emailType = "launch" }: WaitlistEmailParams): string {
  const greeting = name?.trim() ? `Hi ${escapeHtml(name.trim())},` : "Hi there,";
  const confirmation = emailType === "pricing"
    ? "Thanks for signing up for pricing updates. We’ll let you know before paid features start. You’ll also get 25% off when our next courses launch."
    : "Thanks for joining the TerraLearn waitlist. We've received your request and will let you know when enrollment opens.";
  return layout(
    `
    ${h1("You're on the TerraLearn waitlist 🎉")}
    ${p(greeting)}
    ${p(confirmation)}
    ${p("You don't need to do anything else for now. We'll keep you updated.")}
    ${button("Visit TerraLearn", APP_URL)}
    ${sign()}
  `,
    unsubscribeUrl ? { unsubscribeUrl, emailType } : undefined,
  );
}

export interface NewsletterEmailParams {
  email?: string;
  unsubscribeUrl?: string;
}
export function newsletterEmail(params?: NewsletterEmailParams): string {
  return layout(
    `
    ${h1("Welcome to TerraLearn 👋")}
    ${p("Thanks for subscribing to the TerraLearn newsletter. We share new stories, updates, and ways to get involved.")}
    ${p("You'll hear from us when we publish something new.")}
    ${button("Visit TerraLearn", APP_URL)}
    ${sign()}
  `,
    params?.unsubscribeUrl ? { unsubscribeUrl: params.unsubscribeUrl, emailType: "newsletter" } : undefined,
  );
}

export interface VerificationEmailParams {
  name?: string;
  verificationUrl: string;
}
export function verificationEmail({ name, verificationUrl }: VerificationEmailParams): string {
  const greeting = name?.trim() ? `Hi ${escapeHtml(name.trim())},` : "Hi there,";
  return layout(`
    ${h1("Verify your email address")}
    ${p(greeting)}
    ${p("Please verify your email address to finish setting up your TerraLearn account.")}
    ${button("Verify my email", verificationUrl)}
    ${note("This link will expire soon. If you didn't create a TerraLearn account, you can safely ignore this email.")}
    ${sign()}
  `);
}

export interface WelcomeEmailParams {
  name?: string;
}
export function welcomeEmail({ name }: WelcomeEmailParams): string {
  const heading = name?.trim() ? `Welcome to TerraLearn, ${escapeHtml(name.trim())} 👋` : "Welcome to TerraLearn 👋";
  return layout(`
    ${h1(heading)}
    ${p("Your TerraLearn account is ready.")}
    ${p("We're building a learning experience designed to help young people understand the world around them through powerful stories.")}
    ${button("Go to your dashboard", `${APP_URL}/dashboard`)}
    ${sign()}
  `);
}

export interface LoginEmailParams {
  name?: string;
  loginTime: string;
}
export function loginEmail({ name, loginTime }: LoginEmailParams): string {
  const greeting = name?.trim() ? `Hi ${escapeHtml(name.trim())},` : "Hi there,";
  return layout(`
    ${h1("New login to your account")}
    ${p(greeting)}
    ${p(`We noticed a new login to your TerraLearn account on ${escapeHtml(loginTime)}.`)}
    ${p("If this was you, you don't need to do anything. If you didn't log in recently, please secure your account by resetting your password immediately.")}
    ${button("Go to your dashboard", `${APP_URL}/dashboard`)}
    ${sign()}
  `);
}

export interface PasswordResetEmailParams {
  name?: string;
  resetUrl: string;
}
export function passwordResetEmail({ name, resetUrl }: PasswordResetEmailParams): string {
  const greeting = name?.trim() ? `Hi ${escapeHtml(name.trim())},` : "Hi there,";
  return layout(`
    ${h1("Reset your password")}
    ${p(greeting)}
    ${p("We received a request to reset the password for your TerraLearn account.")}
    ${button("Reset password", resetUrl)}
    ${note("If you didn't request a password reset, you can safely ignore this email. Your password won't change.")}
    ${sign()}
  `);
}

export interface InquiryNotificationParams {
  name: string;
  email: string;
  organization: string;
  message: string;
  /** Which form it came from, e.g. "Book a demo". */
  category?: string;
}
export function inquiryNotificationEmail({ name, email, organization, message, category }: InquiryNotificationParams): string {
  return layout(`
    <h2 style="margin:0 0 24px;font-size:22px;">${escapeHtml(category || "New Partner Inquiry")}</h2>
    <p style="font-size:16px;line-height:1.7;"><strong>Name:</strong> ${escapeHtml(name)}</p>
    <p style="font-size:16px;line-height:1.7;"><strong>Email:</strong> ${escapeHtml(email)}</p>
    <p style="font-size:16px;line-height:1.7;"><strong>Organization:</strong> ${escapeHtml(organization)}</p>
    <hr style="border:none;border-top:1px solid #e5ebe8;margin:24px 0;" />
    <p style="font-size:16px;line-height:1.7;white-space:pre-wrap;">${escapeHtml(message)}</p>
  `);
}

import { Resend } from "resend";

/**
 * Reads a required environment variable and throws clearly if it is missing.
 * This makes startup errors obvious rather than silently sending broken emails.
 */
function getRequiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} environment variable is not configured`);
  }
  return value;
}

// Initialize Resend lazily so missing keys fail at call-time, not at import-time.
// In development without a key the mock path below is used instead.
const apiKey = process.env.RESEND_API_KEY;
const resend = apiKey ? new Resend(apiKey) : null;

interface EmailOptions {
  to: string | string[];
  replyTo?: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, replyTo, subject, html }: EmailOptions) {
  if (!resend) {
    console.warn("[Email Mock] Sending email to:", to);
    console.warn("[Email Mock] Subject:", subject);
    console.warn("[Email Mock] HTML:", html);
    return { success: true, mocked: true };
  }

  const { data, error } = await resend.emails.send({
    from: getRequiredEnv("EMAIL_FROM"),
    to,
    ...(replyTo ? { replyTo } : {}),
    subject,
    html,
  });

  if (error) {
    console.error("Failed to send email via Resend:", error);
    return { success: false, error };
  }

  return { success: true, data };
}

// ---------------------------------------------------------------------------
// Email templates
// ---------------------------------------------------------------------------

export async function sendNewsletterConfirmation(email: string) {
  return sendEmail({
    to: email,
    subject: "Welcome to TerraLearn!",
    html: `
      <h1>Welcome to TerraLearn</h1>
      <p>Thank you for subscribing to our newsletter! We're excited to share our stories and updates with you.</p>
      <p>Best,<br/>The TerraLearn Team</p>
    `,
  });
}

export async function sendWaitlistConfirmation(email: string, name: string) {
  const greeting = name && name.trim() ? `Hi ${name}` : "Hi there";
  return sendEmail({
    to: email,
    subject: "You're on the TerraLearn Waitlist!",
    html: `
      <h1>${greeting},</h1>
      <p>Thank you for joining the waitlist for TerraLearn courses. We will let you know as soon as enrollment opens.</p>
      <p>Best,<br/>The TerraLearn Team</p>
    `,
  });
}

/**
 * Sends an internal notification when a partner/school submits an inquiry.
 *
 * - `from`    → EMAIL_FROM env var  (verified Resend sender domain)
 * - `to`      → INQUIRY_EMAIL env var  (internal team inbox)
 * - `replyTo` → the visitor's own email so clicking Reply goes to them
 */
export async function sendInquiryNotification(
  name: string,
  email: string,
  organization: string,
  message: string
) {
  const to = getRequiredEnv("INQUIRY_EMAIL");

  return sendEmail({
    to,
    replyTo: email,
    subject: `New Partner Inquiry from ${organization}`,
    html: `
      <h2>New Inquiry Received</h2>
      <p><strong>Name:</strong> ${name}</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Organization:</strong> ${organization}</p>
      <hr/>
      <p>${message}</p>
    `,
  });
}

import { Resend } from "resend";

/**
 * Reads a required environment variable.
 * Throws a clear error at runtime rather than silently sending broken emails.
 */
export function getRequiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} environment variable is not configured`);
  }
  return value;
}

const apiKey = process.env.RESEND_API_KEY;
const resend = apiKey ? new Resend(apiKey) : null;

export interface SendEmailOptions {
  to: string | string[];
  replyTo?: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, replyTo, subject, html }: SendEmailOptions) {
  if (!resend) {
    console.warn("[Email Mock] to:", to);
    console.warn("[Email Mock] subject:", subject);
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

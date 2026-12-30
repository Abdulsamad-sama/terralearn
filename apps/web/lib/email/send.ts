import { Resend } from "resend";

/** Resend's documented batch limit per API call. */
export const RESEND_BATCH_LIMIT = 100;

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
  headers?: Record<string, string>;
}

export interface BatchEmailMessage {
  to: string;
  subject: string;
  html: string;
  headers?: Record<string, string>;
  replyTo?: string;
}

export interface BatchEmailResult {
  to: string;
  status: "sent" | "failed";
  resendId?: string;
  error?: string;
}

export class ResendRateLimitError extends Error {
  readonly statusCode = 429;
  constructor(message = "Resend's sending limit was reached. Press Send again later to continue.") {
    super(message);
    this.name = "ResendRateLimitError";
  }
}

export async function sendEmail({ to, replyTo, subject, html, headers }: SendEmailOptions) {
  if (!resend) {
    console.warn("[Email Mock] to:", to);
    console.warn("[Email Mock] subject:", subject);
    return { success: true, mocked: true };
  }

  const { data, error } = await resend.emails.send({
    from: getRequiredEnv("EMAIL_FROM"),
    to,
    ...(replyTo ? { replyTo } : {}),
    ...(headers ? { headers } : {}),
    subject,
    html,
  });

  if (error) {
    console.error("Failed to send email via Resend:", error);
    return { success: false, error };
  }

  return { success: true, data };
}

/**
 * Sends up to 100 individual emails via Resend's batch endpoint.
 * Attachments are intentionally unsupported (Resend batch API limit).
 */
export async function sendEmailBatch(messages: BatchEmailMessage[]): Promise<BatchEmailResult[]> {
  if (messages.length === 0) return [];
  if (messages.length > RESEND_BATCH_LIMIT) {
    throw new Error(`Batch exceeds Resend limit of ${RESEND_BATCH_LIMIT} emails per call.`);
  }

  if (!resend) {
    console.warn("[Email Batch Mock] count:", messages.length);
    return messages.map((msg, idx) => ({
      to: msg.to,
      status: "sent" as const,
      resendId: `mock-${Date.now()}-${idx}`,
    }));
  }

  const from = getRequiredEnv("EMAIL_FROM");
  const payload = messages.map((msg) => ({
    from,
    to: msg.to,
    subject: msg.subject,
    html: msg.html,
    ...(msg.replyTo ? { replyTo: msg.replyTo } : {}),
    ...(msg.headers ? { headers: msg.headers } : {}),
  }));

  const { data, error } = await resend.batch.send(payload);
  if (error) {
    if ("statusCode" in error && error.statusCode === 429) {
      throw new ResendRateLimitError();
    }
    const errorMessage = error.message || "Resend batch send failed";
    console.error("Failed to send email batch via Resend:", error);
    return messages.map((msg) => ({
      to: msg.to,
      status: "failed" as const,
      error: errorMessage,
    }));
  }

  const ids = Array.isArray(data?.data) ? data.data : [];
  return messages.map((msg, idx) => ({
    to: msg.to,
    status: "sent" as const,
    resendId: ids[idx]?.id,
  }));
}

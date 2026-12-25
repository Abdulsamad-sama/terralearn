/**
 * Emails the learning app sends from Better Auth: the password reset link
 * and the email check. Sent through Resend's HTTP API (the same service
 * and RESEND_API_KEY / EMAIL_FROM settings as the website), so no new
 * package is needed.
 *
 * The links in these emails let someone into an account, so they are
 * never written to the server log in production.
 */

export type AuthEmail = { to: string; subject: string; html: string; text: string };

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);

function layout(greeting: string, lines: string[], buttonLabel: string, url: string): string {
  const safeUrl = escapeHtml(url);
  return `<!doctype html><html><body style="margin:0;background:#f6f4f0;font-family:Arial,sans-serif;color:#2b2620">
<div style="max-width:480px;margin:0 auto;padding:32px 24px">
<p style="font-size:22px;font-weight:bold;color:#4677b7;margin:0 0 24px">TerraLearn</p>
<div style="background:#ffffff;border-radius:16px;padding:28px 24px">
<p style="font-size:17px;margin:0 0 16px">${escapeHtml(greeting)}</p>
${lines.map((line) => `<p style="font-size:16px;line-height:1.5;color:#5f574e;margin:0 0 16px">${escapeHtml(line)}</p>`).join("")}
<p style="margin:24px 0"><a href="${safeUrl}" style="display:inline-block;background:#4677b7;color:#ffffff;text-decoration:none;font-weight:bold;padding:14px 22px;border-radius:10px">${escapeHtml(buttonLabel)}</a></p>
<p style="font-size:13px;line-height:1.5;color:#847c71;margin:0">If the button doesn't work, copy this link into your browser:<br><a href="${safeUrl}" style="color:#3f6daa;word-break:break-all">${safeUrl}</a></p>
</div></div></body></html>`;
}

const hello = (name: string | null | undefined) => (name?.trim() ? `Hello ${name.trim()},` : "Hello,");

export function passwordResetEmail(user: { email: string; name?: string | null }, url: string): AuthEmail {
  const lines = [
    "Someone asked to reset the password for your TerraLearn account. Click the button to choose a new one. The link works for one hour.",
    "If this wasn't you, you can ignore this email: your password stays the same.",
  ];
  return {
    to: user.email,
    subject: "Reset your TerraLearn password",
    html: layout(hello(user.name), lines, "Choose a new password", url),
    text: `${hello(user.name)}\n\n${lines.join("\n\n")}\n\n${url}`,
  };
}

export function verifyEmailEmail(user: { email: string; name?: string | null }, url: string): AuthEmail {
  const lines = ["Please confirm this is your email address for TerraLearn."];
  return {
    to: user.email,
    subject: "Confirm your email for TerraLearn",
    html: layout(hello(user.name), lines, "Confirm my email", url),
    text: `${hello(user.name)}\n\n${lines.join("\n\n")}\n\n${url}`,
  };
}

/**
 * Sends one email through Resend. Without RESEND_API_KEY it refuses in
 * production (so a reset request fails visibly instead of silently) and,
 * on a developer's computer, prints the email to the terminal instead.
 */
export async function sendAuthEmail(email: AuthEmail, fetchImpl: typeof fetch = fetch): Promise<void> {
  // Children log in with a learner code and have a stand-in address
  // (…@learners.invalid) that can't receive mail: a grown-up resets their
  // password from the dashboard instead.
  if (email.to.trim().toLowerCase().endsWith(".invalid")) return;
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();
  if (!apiKey || !from) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("RESEND_API_KEY and EMAIL_FROM must be set to send account emails.");
    }
    console.info(`[auth email, not sent: no RESEND_API_KEY] to=${email.to} subject="${email.subject}"\n${email.text}`);
    return;
  }
  const response = await fetchImpl("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [email.to], subject: email.subject, html: email.html, text: email.text }),
  });
  if (!response.ok) {
    throw new Error(`Resend refused the "${email.subject}" email (status ${response.status}).`);
  }
}

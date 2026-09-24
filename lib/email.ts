import { Resend } from "resend";

// Initialize Resend with the API key from environment variables.
// If RESEND_API_KEY is missing, we'll log a warning and fall back to mocking.
const apiKey = process.env.RESEND_API_KEY;
const resend = apiKey ? new Resend(apiKey) : null;

// The sender email for all TerraLearn correspondence
const SENDER_EMAIL = "hello@terralearn.org"; // Ensure this domain is verified in Resend

interface EmailOptions {
  to: string | string[];
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: EmailOptions) {
  if (!resend) {
    console.warn("[Email Mock] Sending email to:", to);
    console.warn("[Email Mock] Subject:", subject);
    console.warn("[Email Mock] HTML:", html);
    return { success: true, mocked: true };
  }

  try {
    const data = await resend.emails.send({
      from: `TerraLearn <${SENDER_EMAIL}>`,
      to,
      subject,
      html,
    });
    
    return { success: true, data };
  } catch (error) {
    console.error("Failed to send email:", error);
    return { success: false, error };
  }
}

// Specific email templates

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
  return sendEmail({
    to: email,
    subject: "You're on the TerraLearn Waitlist!",
    html: `
      <h1>Hi ${name},</h1>
      <p>Thank you for joining the waitlist for TerraLearn courses. We will let you know as soon as enrollment opens for your role.</p>
      <p>Best,<br/>The TerraLearn Team</p>
    `,
  });
}

export async function sendInquiryNotification(name: string, email: string, organization: string, message: string) {
  // Send to the internal team (we'll send it to the same sender email or an admin email)
  return sendEmail({
    to: SENDER_EMAIL, 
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

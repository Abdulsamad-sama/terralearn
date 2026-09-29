/**
 * lib/email/index.ts
 *
 * Public API for all TerraLearn transactional emails.
 * Import from "@/lib/email" — never import send.ts or templates.ts directly.
 */

export { sendEmail } from "./send";

import { sendEmail } from "./send";
import { getRequiredEnv } from "./send";
import {
  waitlistEmail,
  newsletterEmail,
  verificationEmail,
  verificationOtpEmail,
  welcomeEmail,
  loginEmail,
  passwordResetEmail,
  enrollmentOpenEmail,
  courseEnrollmentEmail,
  inquiryNotificationEmail,
} from "./templates";

export type {
  WaitlistEmailParams,
  NewsletterEmailParams,
  VerificationEmailParams,
  VerificationOtpEmailParams,
  WelcomeEmailParams,
  LoginEmailParams,
  PasswordResetEmailParams,
  EnrollmentOpenEmailParams,
  CourseEnrollmentEmailParams,
  InquiryNotificationParams,
} from "./templates";

// ---------------------------------------------------------------------------
// Transactional senders
// ---------------------------------------------------------------------------

export async function sendWaitlistConfirmation(email: string, name?: string) {
  return sendEmail({
    to: email,
    subject: "You're on the TerraLearn waitlist 🎉",
    html: waitlistEmail({ name }),
  });
}

export async function sendNewsletterConfirmation(email: string) {
  return sendEmail({
    to: email,
    subject: "Welcome to the TerraLearn newsletter",
    html: newsletterEmail(),
  });
}

export async function sendVerificationEmail(email: string, name: string, verificationUrl: string) {
  return sendEmail({
    to: email,
    subject: "Verify your TerraLearn email address",
    html: verificationEmail({ name, verificationUrl }),
  });
}

export async function sendVerificationOtpEmail(email: string, otp: string) {
  return sendEmail({
    to: email,
    subject: "Your TerraLearn verification code",
    html: verificationOtpEmail({ otp }),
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

export async function sendEnrollmentOpenEmail(email: string, name?: string) {
  return sendEmail({
    to: email,
    subject: "TerraLearn enrollment is now open",
    html: enrollmentOpenEmail({ name }),
  });
}

export async function sendCourseEnrollmentEmail(
  email: string,
  name: string,
  courseName: string,
  courseUrl: string
) {
  return sendEmail({
    to: email,
    subject: `You're enrolled in ${courseName}`,
    html: courseEnrollmentEmail({ name, courseName, courseUrl }),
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
  message: string
) {
  return sendEmail({
    to: getRequiredEnv("INQUIRY_EMAIL"),
    replyTo: email,
    subject: `New Partner Inquiry from ${organization}`,
    html: inquiryNotificationEmail({ name, email, organization, message }),
  });
}

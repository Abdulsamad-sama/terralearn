const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://terralearn.org";
const CURRENT_YEAR = new Date().getFullYear();

/**
 * Shared outer shell — every TerraLearn email uses this wrapper.
 * Inner content is injected via `body`.
 */
function layout(body: string): string {
  return `
<div style="margin:0;padding:0;background:#f6f8f7;font-family:Arial,Helvetica,sans-serif;color:#17211d;">
  <div style="max-width:600px;margin:0 auto;padding:40px 20px;">
    <div style="background:#ffffff;border-radius:12px;padding:40px 32px;">
      ${body}
    </div>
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

export interface WaitlistEmailParams {
  name?: string;
}
export function waitlistEmail({ name }: WaitlistEmailParams): string {
  const greeting = name?.trim() ? `Hi ${name},` : "Hi there,";
  return layout(`
    ${h1("You're on the TerraLearn waitlist 🎉")}
    ${p(greeting)}
    ${p("Thanks for joining the TerraLearn waitlist. We've received your request and will let you know when enrollment opens.")}
    ${p("You don't need to do anything else for now. We'll keep you updated.")}
    ${button("Visit TerraLearn", APP_URL)}
    ${sign()}
  `);
}

export interface NewsletterEmailParams {
  email: string;
}
export function newsletterEmail(): string {
  return layout(`
    ${h1("Welcome to TerraLearn 👋")}
    ${p("Thanks for subscribing to the TerraLearn newsletter. We share new stories, updates, and ways to get involved.")}
    ${p("You'll hear from us when we publish something new.")}
    ${button("Visit TerraLearn", APP_URL)}
    ${sign()}
  `);
}

export interface VerificationEmailParams {
  name?: string;
  verificationUrl: string;
}
export function verificationEmail({ name, verificationUrl }: VerificationEmailParams): string {
  const greeting = name?.trim() ? `Hi ${name},` : "Hi there,";
  return layout(`
    ${h1("Verify your email address")}
    ${p(greeting)}
    ${p("Please verify your email address to finish setting up your TerraLearn account.")}
    ${button("Verify my email", verificationUrl)}
    ${note("This link will expire soon. If you didn't create a TerraLearn account, you can safely ignore this email.")}
    ${sign()}
  `);
}

export interface VerificationOtpEmailParams {
  otp: string;
}
export function verificationOtpEmail({ otp }: VerificationOtpEmailParams): string {
  return layout(`
    ${h1("Your verification code")}
    ${p("Please use the code below to verify your email address and finish setting up your TerraLearn account.")}
    <div style="background:#f6f8f7;border-radius:8px;padding:20px;margin:24px 0;text-align:center;">
      <strong style="font-size:32px;letter-spacing:8px;color:#111827;">${otp}</strong>
    </div>
    ${note("This code will expire in 5 minutes. If you didn't request this, you can safely ignore this email.")}
    ${sign()}
  `);
}

export interface WelcomeEmailParams {
  name?: string;
}
export function welcomeEmail({ name }: WelcomeEmailParams): string {
  const heading = name?.trim() ? `Welcome to TerraLearn, ${name} 👋` : "Welcome to TerraLearn 👋";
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
  const greeting = name?.trim() ? `Hi ${name},` : "Hi there,";
  return layout(`
    ${h1("New login to your account")}
    ${p(greeting)}
    ${p(`We noticed a new login to your TerraLearn account on ${loginTime}.`)}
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
  const greeting = name?.trim() ? `Hi ${name},` : "Hi there,";
  return layout(`
    ${h1("Reset your password")}
    ${p(greeting)}
    ${p("We received a request to reset the password for your TerraLearn account.")}
    ${button("Reset password", resetUrl)}
    ${note("If you didn't request a password reset, you can safely ignore this email. Your password won't change.")}
    ${sign()}
  `);
}

export interface EnrollmentOpenEmailParams {
  name?: string;
}
export function enrollmentOpenEmail({ name }: EnrollmentOpenEmailParams): string {
  const greeting = name?.trim() ? `Hi ${name},` : "Hi there,";
  return layout(`
    ${h1("Enrollment is now open 🎓")}
    ${p(greeting)}
    ${p("You joined the TerraLearn waitlist, and we're excited to let you know that enrollment is now open.")}
    ${p("You can now explore the available courses and begin your learning journey.")}
    ${button("Explore courses", `${APP_URL}/courses`)}
    ${sign()}
  `);
}

export interface CourseEnrollmentEmailParams {
  name?: string;
  courseName: string;
  courseUrl: string;
}
export function courseEnrollmentEmail({ name, courseName, courseUrl }: CourseEnrollmentEmailParams): string {
  const greeting = name?.trim() ? `Hi ${name},` : "Hi there,";
  return layout(`
    ${h1("You're enrolled 🎉")}
    ${p(greeting)}
    ${p("You're officially enrolled in:")}
    <div style="background:#f6f8f7;border-radius:8px;padding:20px;margin:24px 0;">
      <strong style="font-size:18px;">${courseName}</strong>
    </div>
    ${p("Your course is now available from your TerraLearn dashboard.")}
    ${button("Start learning", courseUrl)}
    ${sign()}
  `);
}

export interface InquiryNotificationParams {
  name: string;
  email: string;
  organization: string;
  message: string;
}
export function inquiryNotificationEmail({ name, email, organization, message }: InquiryNotificationParams): string {
  return layout(`
    <h2 style="margin:0 0 24px;font-size:22px;">New Partner Inquiry</h2>
    <p style="font-size:16px;line-height:1.7;"><strong>Name:</strong> ${name}</p>
    <p style="font-size:16px;line-height:1.7;"><strong>Email:</strong> ${email}</p>
    <p style="font-size:16px;line-height:1.7;"><strong>Organization:</strong> ${organization}</p>
    <hr style="border:none;border-top:1px solid #e5ebe8;margin:24px 0;" />
    <p style="font-size:16px;line-height:1.7;white-space:pre-wrap;">${message}</p>
  `);
}

/**
 * features/conversion/schemas.ts
 *
 * Zod schemas and inferred types for all public conversion forms.
 * Re-exported from lib/validations/conversion.ts for backward compat.
 */
export {
  newsletterSchema,
  waitlistSchema,
  simpleWaitlistSchema,
  inquirySchema,
  enquirySchema,
  type NewsletterInput,
  type WaitlistInput,
  type SimpleWaitlistInput,
  type InquiryInput,
  type EnquiryInput,
} from "@/lib/validations/conversion";


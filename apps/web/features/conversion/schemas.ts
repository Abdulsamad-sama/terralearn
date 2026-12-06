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
  type NewsletterInput,
  type WaitlistInput,
  type SimpleWaitlistInput,
  type InquiryInput,
} from "@/lib/validations/conversion";


import { z } from "zod";

export const newsletterSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address.").transform((email) => email.toLowerCase()),
  source: z.string().optional(),
});

export type NewsletterInput = z.infer<typeof newsletterSchema>;

export const waitlistSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters."),
  email: z.string().trim().email("Please enter a valid email address.").transform((email) => email.toLowerCase()),
  role: z.enum(["YOUNG_PERSON", "PARENT", "TEACHER", "SCHOOL", "ORGANIZATION", "OTHER"]),
});

export type WaitlistInput = z.infer<typeof waitlistSchema>;

/** Where a waitlist entry came from, shown in /admin → Waitlist. */
export const WAITLIST_SOURCES = ["pricing"] as const;

export const simpleWaitlistSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address.").transform((email) => email.toLowerCase()),
  source: z.enum(WAITLIST_SOURCES).optional(),
});

export type SimpleWaitlistInput = z.infer<typeof simpleWaitlistSchema>;

export const inquirySchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters."),
  email: z.string().trim().email("Please enter a valid email address.").transform((email) => email.toLowerCase()),
  organization: z.string().trim().min(2, "Organization name is required."),
  message: z.string().trim().min(10, "Please provide more details in your message."),
});

export type InquiryInput = z.infer<typeof inquirySchema>;

export const ENQUIRY_KINDS = ["demo", "partner"] as const;

const chosen = z.string().trim().max(40);

/**
 * Book a Demo and Partner with Us. The choices are the words the visitor
 * saw: editors can change them in /admin, so only their length is checked.
 */
export const enquirySchema = z
  .object({
    kind: z.enum(ENQUIRY_KINDS),
    who: chosen,
    name: z.string().trim().min(2, "Please enter your name.").max(160),
    email: z.string().trim().max(254).email("Please enter a valid email address.").transform((email) => email.toLowerCase()),
    organisation: z.string().trim().max(200),
    learners: chosen,
    interests: z.array(chosen).max(10),
    message: z.string().trim().max(5000),
  })
  .refine((data) => data.kind !== "partner" || data.message.length >= 10, {
    path: ["message"],
    message: "Please tell us a little more.",
  });

export type EnquiryInput = z.infer<typeof enquirySchema>;

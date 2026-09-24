import { z } from "zod";

export const newsletterSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  source: z.string().optional(),
});

export type NewsletterInput = z.infer<typeof newsletterSchema>;

export const waitlistSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  email: z.string().email("Please enter a valid email address."),
  role: z.enum(["STUDENT", "PARENT", "EDUCATOR", "OTHER"], {
    message: "Please select a valid role.",
  }),
});

export type WaitlistInput = z.infer<typeof waitlistSchema>;

export const simpleWaitlistSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
});

export type SimpleWaitlistInput = z.infer<typeof simpleWaitlistSchema>;

export const inquirySchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  email: z.string().email("Please enter a valid email address."),
  organization: z.string().min(2, "Organization name is required."),
  message: z.string().min(10, "Please provide more details in your message."),
});

export type InquiryInput = z.infer<typeof inquirySchema>;

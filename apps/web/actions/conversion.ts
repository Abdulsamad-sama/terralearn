"use server";

import * as conversionActions from "@/features/conversion/actions";
import type {
  NewsletterInput,
  WaitlistInput,
  SimpleWaitlistInput,
  InquiryInput,
} from "@/features/conversion/schemas";
import type { EnquiryKind, EnquiryResult, EnquiryValues } from "@/components/pages/enquiry-form/enquiry-form-content";
import type { ActionResult } from "@/types/action-result";

export async function subscribeToNewsletter(data: NewsletterInput): Promise<ActionResult<void>> {
  return conversionActions.subscribeToNewsletter(data);
}

export async function joinWaitlist(data: WaitlistInput): Promise<ActionResult<void>> {
  return conversionActions.joinWaitlist(data);
}

export async function joinWaitlistSimple(data: SimpleWaitlistInput): Promise<ActionResult<void>> {
  return conversionActions.joinWaitlistSimple(data);
}

export async function submitInquiry(data: InquiryInput): Promise<ActionResult<void>> {
  return conversionActions.submitInquiry(data);
}

/** The Book a Demo and Partner with Us forms; the page says which one it is. */
export async function sendEnquiry(kind: EnquiryKind, values: EnquiryValues): Promise<EnquiryResult> {
  const result = await conversionActions.submitEnquiry({ ...values, kind });
  return result.ok ? { ok: true } : { ok: false, message: result.error.message };
}

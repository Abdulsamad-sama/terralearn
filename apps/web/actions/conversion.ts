"use server";

import * as conversionActions from "@/features/conversion/actions";
import type {
  NewsletterInput,
  WaitlistInput,
  SimpleWaitlistInput,
  InquiryInput,
} from "@/features/conversion/schemas";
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

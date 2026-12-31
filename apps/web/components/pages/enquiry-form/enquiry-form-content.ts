/**
 * The form shared by Book a Demo and Partner with Us: what each page asks,
 * and the checks run before it is sent.
 */

export type Choice = { value: string; label: string };

export type EnquiryFormContent = {
  kind: "demo" | "partner";
  whoLabel: string;
  who: Choice[];
  organisationLabel: string;
  /** Book a Demo only; an empty list hides it. */
  learnersLabel: string;
  learners: Choice[];
  /** Partner with Us only; an empty list hides it. */
  interestsLabel: string;
  interests: Choice[];
  messageLabel: string;
  messagePlaceholder: string;
  messageRequired: boolean;
  buttonLabel: string;
  successHeading: string;
  successMessage: string;
};

/** The "Reach us on WhatsApp" button. The number has the country code, e.g. "+234 …". */
export type WhatsAppContent = { label: string; number: string; message: string };

export type EnquiryValues = {
  who: string;
  name: string;
  email: string;
  organisation: string;
  learners: string;
  interests: string[];
  message: string;
};

export type EnquiryErrors = Partial<Record<keyof EnquiryValues, string>>;
export type EnquiryResult = { ok: true } | { ok: false; message: string };

/** A family booking a demo has no school or organisation to name. */
export const FAMILY = "family";
export const OTHERS = "others";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** "Others" booking a demo may not belong to an organisation, so it's optional for them. */
export function organisationOptional(form: EnquiryFormContent, who: string): boolean {
  return form.kind === "demo" && who === OTHERS;
}

/** Quick checks in the browser. The server checks everything again. */
export function checkEnquiry(form: EnquiryFormContent, values: EnquiryValues): EnquiryErrors {
  const errors: EnquiryErrors = {};
  if (!values.who) errors.who = "Please choose one.";
  if (values.name.trim().length < 2) errors.name = "Please enter your name.";
  if (!EMAIL.test(values.email.trim())) errors.email = "Please enter a valid email address.";
  const needsOrganisation = values.who !== FAMILY && !organisationOptional(form, values.who);
  if (needsOrganisation && values.organisation.trim().length < 2) errors.organisation = "Please enter the name.";
  if (form.messageRequired && values.message.trim().length < 10) errors.message = "Please tell us a little more.";
  return errors;
}

/** The WhatsApp chat link, or null until a number is filled in. */
export function whatsAppUrl({ number, message }: WhatsAppContent): string | null {
  const digits = number.replace(/\D/g, "");
  return digits.length >= 8 ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}` : null;
}

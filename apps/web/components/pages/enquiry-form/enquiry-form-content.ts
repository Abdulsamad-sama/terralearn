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
  /** Partner with Us only: "tick all that apply". */
  interestsLabel: string;
  interests: Choice[];
  /** Book a Demo only. */
  learnersLabel: string;
  learners: Choice[];
  timeLabel: string;
  timePlaceholder: string;
  messageLabel: string;
  messagePlaceholder: string;
  messageRequired: boolean;
  buttonLabel: string;
  successHeading: string;
  successMessage: string;
};

export type EnquiryValues = {
  who: string;
  name: string;
  email: string;
  organisation: string;
  phone: string;
  interests: string[];
  learners: string;
  time: string;
  message: string;
};

export type EnquiryErrors = Partial<Record<keyof EnquiryValues, string>>;
export type EnquiryResult = { ok: true } | { ok: false; message: string };

/** A family booking a demo has no school or organisation to name. */
export const FAMILY = "family";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Quick checks in the browser. The server checks everything again. */
export function checkEnquiry(form: EnquiryFormContent, values: EnquiryValues): EnquiryErrors {
  const errors: EnquiryErrors = {};
  if (!values.who) errors.who = "Please choose one.";
  if (values.name.trim().length < 2) errors.name = "Please enter your name.";
  if (!EMAIL.test(values.email.trim())) errors.email = "Please enter a valid email address.";
  if (values.who !== FAMILY && values.organisation.trim().length < 2) errors.organisation = "Please enter the name.";
  if (form.messageRequired && values.message.trim().length < 10) errors.message = "Please tell us a little more.";
  return errors;
}

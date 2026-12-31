/**
 * The form shared by Book a Demo and Partner with Us: what each page asks,
 * and the checks run before it is sent. The words come from /admin.
 */

/** What happens to the "School or organisation name" box after a choice. */
export const NAME_BOX = {
  required: "Ask for it",
  optional: "Ask, but optional",
  hidden: "Hide it",
} as const;
export type NameBox = keyof typeof NAME_BOX;

/**
 * A choice, and what picking it does to the organisation boxes. Used by the
 * first question of each page: "Who is the demo for?" and "What are you
 * interested in?" (where someone with only a question needs no organisation).
 */
export type Choice = { label: string; nameBox: NameBox };

export type EnquiryKind = "demo" | "partner";

export type EnquiryFormContent = {
  kind: EnquiryKind;
  whoLabel: string;
  who: Choice[];
  nameLabel: string;
  emailLabel: string;
  organisationLabel: string;
  /** Book a Demo only. */
  learnersLabel: string;
  learners: string[];
  /** Partner with Us only. */
  interestsLabel: string;
  interests: Choice[];
  messageLabel: string;
  messagePlaceholder: string;
  buttonLabel: string;
  successHeading: string;
  successMessage: string;
};

/** The "Reach us on WhatsApp" button. The number has the country code, e.g. "+234 …". */
export type WhatsAppContent = { label: string; number: string; message: string };

/** What the visitor filled in. Choices are kept as the words they saw. */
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

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Whether to ask for the organisation, given what was chosen. */
export function nameBoxFor(form: EnquiryFormContent, { who, interests }: Pick<EnquiryValues, "who" | "interests">): NameBox {
  if (form.kind === "demo") return form.who.find((choice) => choice.label === who)?.nameBox ?? "required";
  const optional = form.interests.some((choice) => choice.nameBox === "optional" && interests.includes(choice.label));
  return optional ? "optional" : "required";
}

/** Quick checks in the browser. The server checks everything again. */
export function checkEnquiry(form: EnquiryFormContent, values: EnquiryValues): EnquiryErrors {
  const errors: EnquiryErrors = {};
  const nameBox = nameBoxFor(form, values);
  const whoOptional = form.kind === "partner" && nameBox === "optional";
  if (form.who.length > 0 && !values.who && !whoOptional) errors.who = "Please choose one.";
  if (values.name.trim().length < 2) errors.name = "Please enter your name.";
  if (!EMAIL.test(values.email.trim())) errors.email = "Please enter a valid email address.";
  if (nameBox === "required" && values.organisation.trim().length < 2) errors.organisation = "Please enter the name.";
  if (form.kind === "partner" && values.message.trim().length < 10) errors.message = "Please tell us a little more.";
  return errors;
}

/** Digits only, with the country code: 8 to 15 of them, and never starting with 0. */
export function whatsAppDigits(number: string): string | null {
  const digits = number.replace(/\D/g, "").replace(/^00/, "");
  return /^[1-9]\d{7,14}$/.test(digits) ? digits : null;
}

/** The WhatsApp chat link, or null until a number is filled in. */
export function whatsAppUrl({ number, message }: WhatsAppContent): string | null {
  const digits = whatsAppDigits(number);
  if (!digits) return null;
  return message ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}` : `https://wa.me/${digits}`;
}

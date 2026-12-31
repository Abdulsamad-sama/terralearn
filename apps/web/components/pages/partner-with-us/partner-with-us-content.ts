import type { EnquiryPageContent } from "@/components/pages/enquiry-form/enquiry-page";
import { styledFromText } from "@/components/pages/site-wide/styled-text-data";
import { DESIGN_STYLE } from "@/components/pages/site-wide/text-style";

/** PARTNER WITH US (/partner-with-us) — the wording the page starts with. */
export const DEFAULT_PARTNER: EnquiryPageContent = {
  title: styledFromText("Partner with us"),
  titleStyle: DESIGN_STYLE,
  intro: styledFromText("We welcome NGOs, foundations, government institutions, libraries and others who care about children's education."),
  form: {
    kind: "partner",
    whoLabel: "What kind of organisation are you?",
    who: [
      { value: "ngo", label: "NGO" },
      { value: "foundation", label: "Foundation" },
      { value: "government", label: "Government" },
      { value: "library", label: "Library" },
      { value: "company", label: "Company" },
      { value: "others", label: "Others" },
    ],
    organisationLabel: "Organisation name",
    learnersLabel: "",
    learners: [],
    interestsLabel: "What are you interested in?",
    interests: [
      { value: "community", label: "Community programmes" },
      { value: "content", label: "Creating stories" },
      { value: "awareness", label: "Raising awareness" },
      { value: "scale", label: "Reaching more places" },
      { value: "others", label: "Others" },
    ],
    messageLabel: "How would you like to work together?",
    messagePlaceholder: "An early idea is enough",
    messageRequired: true,
    buttonLabel: "Send message",
    successHeading: "Thank you!",
    successMessage: "We have your message. Someone from our team will email you to talk about it.",
  },
  seo: {
    metaTitle: "Partner with Us",
    metaDescription: "Partner with TerraLearn. We welcome NGOs, foundations, government institutions, libraries and others who care about children's education.",
  },
};

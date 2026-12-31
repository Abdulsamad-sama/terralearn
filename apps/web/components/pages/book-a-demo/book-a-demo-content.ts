import type { EnquiryPageContent } from "@/components/pages/enquiry-form/enquiry-page";
import { styledFromText } from "@/components/pages/site-wide/styled-text-data";
import { DESIGN_STYLE } from "@/components/pages/site-wide/text-style";

/** BOOK A DEMO (/book-a-demo) — the wording the page starts with. */
export const DEFAULT_BOOK_A_DEMO: EnquiryPageContent = {
  title: styledFromText("Book a demo"),
  titleStyle: DESIGN_STYLE,
  intro: styledFromText("Tell us a little about your learners, and we'll arrange a time to show you around."),
  form: {
    kind: "demo",
    whoLabel: "Who is the demo for?",
    who: [
      { value: "school", label: "A school" },
      { value: "organisation", label: "An organisation" },
      { value: "family", label: "A family" },
      { value: "others", label: "Others" },
    ],
    organisationLabel: "School or organisation name",
    learnersLabel: "How many learners?",
    learners: [
      { value: "1-50", label: "1–50" },
      { value: "51-200", label: "51–200" },
      { value: "201-500", label: "201–500" },
      { value: "500+", label: "More than 500" },
    ],
    interestsLabel: "",
    interests: [],
    messageLabel: "Anything we should know?",
    messagePlaceholder: "e.g. the best day and time for you",
    messageRequired: false,
    buttonLabel: "Book a demo",
    successHeading: "Thank you!",
    successMessage: "We have your request. Someone from our team will email you to agree a time.",
  },
  // The button stays hidden until TerraLearn's WhatsApp number is filled in.
  whatsApp: { label: "Reach us on WhatsApp", number: "", message: "Hello TerraLearn, I'd like to book a demo." },
  seo: {
    metaTitle: "Book a Demo",
    metaDescription: "Book a TerraLearn demo for your school, organisation or family.",
  },
};

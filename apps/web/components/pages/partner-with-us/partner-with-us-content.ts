import type { EnquiryPageContent } from "@/components/pages/enquiry-form/enquiry-page";
import { styledFromText } from "@/components/pages/site-wide/styled-text-data";
import { DESIGN_STYLE } from "@/components/pages/site-wide/text-style";

/** PARTNER WITH US (/partner-with-us) — the wording it starts with. Edited in /admin → Partner with Us page. */
export const DEFAULT_PARTNER: EnquiryPageContent = {
  title: styledFromText("Partner with us"),
  titleStyle: DESIGN_STYLE,
  intro: styledFromText("We welcome NGOs, foundations, government institutions, libraries and others who care about children's education."),
  form: {
    kind: "partner",
    whoLabel: "Type of organisation",
    who: ["NGO", "Foundation", "Government", "Library", "Company", "Others"].map((label) => ({ label, nameBox: "required" })),
    nameLabel: "Your name",
    emailLabel: "Email",
    organisationLabel: "Organisation name",
    learnersLabel: "",
    learners: [],
    interestsLabel: "What are you interested in?",
    interests: [
      { label: "I have a question", nameBox: "optional" },
      { label: "Community programmes", nameBox: "required" },
      { label: "Raising awareness", nameBox: "required" },
      { label: "Reaching more places", nameBox: "required" },
      { label: "Others", nameBox: "required" },
    ],
    messageLabel: "Tell us what you have in mind",
    messagePlaceholder: "A question or an early idea is enough",
    buttonLabel: "Send message",
    successHeading: "Thank you!",
    successMessage: "We have received your message. Someone from our team will reach out to you.",
  },
  whatsApp: { label: "Reach us on WhatsApp", number: "+2347068123665", message: "Hello TerraLearn, I'd like to get in touch." },
  seo: {
    metaTitle: "Partner with Us",
    metaDescription: "Partner with TerraLearn. We welcome NGOs, foundations, government institutions, libraries and others who care about children's education.",
  },
};

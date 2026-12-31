import type { HomeImage } from "@/components/pages/home/home-content";
import type { EnquiryFormContent } from "@/components/pages/enquiry-form/enquiry-form-content";
import { DEFAULT_PICTURES, type SchoolsPoint } from "@/components/pages/schools/schools-content";
import { styledFromText, type StyledText } from "@/components/pages/site-wide/styled-text-data";
import { DESIGN_STYLE, type TextStyle } from "@/components/pages/site-wide/text-style";

/** PARTNER WITH US (/partner-with-us) — the shape of its content and the wording it starts with. */
export type PartnerContent = {
  hero: { title: StyledText; titleStyle: TextStyle; intro: StyledText; buttonLabel: string; picture: HomeImage | null };
  ways: { heading: StyledText; headingStyle: TextStyle; points: SchoolsPoint[] };
  formHeading: StyledText;
  formHeadingStyle: TextStyle;
  formIntro: StyledText;
  form: EnquiryFormContent;
  otherLine: { text: string; link: { label: string; url: string } | null };
  seo: { metaTitle: string; metaDescription: string };
};

/** The form's id, for the button at the top and links such as /partner-with-us#form. */
export const PARTNER_FORM_ID = "form";

const t = styledFromText;

export const DEFAULT_PARTNER: PartnerContent = {
  hero: {
    title: t("Let's reach more children, together"),
    titleStyle: DESIGN_STYLE,
    intro: t("We welcome NGOs, foundations, government institutions, libraries and others who care about children's learning."),
    buttonLabel: "Start a conversation",
    picture: DEFAULT_PICTURES.organisations,
  },
  ways: {
    heading: t("Ways we can work together"),
    headingStyle: DESIGN_STYLE,
    points: [
      { icon: "people", colour: "blue", title: "Bring TerraLearn to your community", text: t("Use our lessons and activities in your outreach, youth and after-school programmes.") },
      { icon: "film", colour: "orange", title: "Create stories with us", text: t("Develop animated content around the topics your organisation wants children to understand.") },
      { icon: "megaphone", colour: "green", title: "Raise awareness", text: t("Explain climate change, sustainability and science through stories children relate to.") },
      { icon: "layers", colour: "blue", title: "Reach more places", text: t("Share the same digital resources across many schools, communities and locations.") },
    ],
  },
  formHeading: t("Tell us what you have in mind"),
  formHeadingStyle: DESIGN_STYLE,
  formIntro: t("An early idea is enough to get started."),
  form: {
    kind: "partner",
    whoLabel: "What kind of organisation are you?",
    who: [
      { value: "ngo", label: "NGO" },
      { value: "foundation", label: "Foundation" },
      { value: "government", label: "Government" },
      { value: "library", label: "Library" },
      { value: "company", label: "Company" },
      { value: "other", label: "Something else" },
    ],
    organisationLabel: "Organisation name",
    interestsLabel: "What are you interested in?",
    interests: [
      { value: "community", label: "Community programmes" },
      { value: "content", label: "Creating stories" },
      { value: "awareness", label: "Raising awareness" },
      { value: "scale", label: "Reaching more places" },
    ],
    learnersLabel: "",
    learners: [],
    timeLabel: "",
    timePlaceholder: "",
    messageLabel: "How would you like to work together?",
    messagePlaceholder: "Your idea, the children you work with, where you are…",
    messageRequired: true,
    buttonLabel: "Send message",
    successHeading: "Thank you!",
    successMessage: "We have your message. Someone from our team will email you to talk about it.",
  },
  otherLine: { text: "Want to see TerraLearn first?", link: { label: "Book a demo", url: "/book-a-demo" } },
  seo: {
    metaTitle: "Partner with Us",
    metaDescription: "Work with TerraLearn to bring animated, hands-on learning to more children. For NGOs, foundations, government institutions, libraries and others.",
  },
};

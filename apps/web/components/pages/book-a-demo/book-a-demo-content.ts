import type { HomeImage } from "@/components/pages/home/home-content";
import type { EnquiryFormContent } from "@/components/pages/enquiry-form/enquiry-form-content";
import type { SchoolsPoint } from "@/components/pages/schools/schools-content";
import { styledFromText, type StyledText } from "@/components/pages/site-wide/styled-text-data";
import { DESIGN_STYLE, type TextStyle } from "@/components/pages/site-wide/text-style";

/** BOOK A DEMO (/book-a-demo) — the shape of its content and the wording it starts with. */
export type BookADemoContent = {
  hero: { title: StyledText; titleStyle: TextStyle; intro: StyledText };
  form: EnquiryFormContent;
  leftPicture: HomeImage | null;
  rightPicture: HomeImage | null;
  show: { heading: StyledText; headingStyle: TextStyle; points: SchoolsPoint[] };
  otherLine: { text: string; link: { label: string; url: string } | null };
  seo: { metaTitle: string; metaDescription: string };
};

const t = styledFromText;

export const DEFAULT_BOOK_A_DEMO: BookADemoContent = {
  hero: {
    title: t("See TerraLearn in action"),
    titleStyle: DESIGN_STYLE,
    intro: t("Tell us a little about your learners, and we'll arrange a time to show you around."),
  },
  form: {
    kind: "demo",
    whoLabel: "Who is the demo for?",
    who: [
      { value: "school", label: "A school" },
      { value: "organisation", label: "An organisation" },
      { value: "family", label: "A family" },
    ],
    organisationLabel: "School or organisation name",
    interestsLabel: "",
    interests: [],
    learnersLabel: "How many learners?",
    learners: [
      { value: "1-50", label: "Up to 50" },
      { value: "51-200", label: "51 to 200" },
      { value: "201-500", label: "201 to 500" },
      { value: "500+", label: "More than 500" },
    ],
    timeLabel: "When suits you best?",
    timePlaceholder: "e.g. weekday mornings",
    messageLabel: "Anything you'd like us to cover?",
    messagePlaceholder: "Classes, subjects, questions…",
    messageRequired: false,
    buttonLabel: "Book a demo",
    successHeading: "Thank you!",
    successMessage: "We have your request. Someone from our team will email you to agree a time.",
  },
  leftPicture: {
    src: "/pages/home/offer-young-scientist.webp",
    alt: "",
    width: 371,
    height: 997,
  },
  rightPicture: {
    src: "/pages/home/offer-storyteller.webp",
    alt: "",
    width: 623,
    height: 1000,
  },
  show: {
    heading: t("What we'll show you"),
    headingStyle: DESIGN_STYLE,
    points: [
      { icon: "film", colour: "orange", title: "Our animated lessons", text: t("Watch how our stories connect classroom topics to everyday life.") },
      { icon: "flask", colour: "green", title: "Hands-on activities", text: t("See the practical tasks that get children exploring and experimenting.") },
      { icon: "school", colour: "blue", title: "How it fits your learners", text: t("Talk through using TerraLearn in lessons, science clubs, programmes or at home.") },
    ],
  },
  otherLine: { text: "Want to work with us on a programme?", link: { label: "Partner with us", url: "/partner-with-us" } },
  seo: {
    metaTitle: "Book a Demo",
    metaDescription: "Book a TerraLearn demo for your school, organisation or family and see our animated lessons and hands-on activities in action.",
  },
};

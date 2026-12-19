import type { HomeImage } from "@/components/pages/home/home-content";
import { styledFromText, type StyledText } from "@/components/pages/site-wide/styled-text-data";
import { DESIGN_STYLE, type TextStyle } from "@/components/pages/site-wide/text-style";

/**
 * Pricing page (/pricing) — the shape of its content and the approved
 * wording it starts with (design of Dec 2026). The words are edited in
 * /admin → Pricing page; this file only holds the starting point.
 */

export type PricingLink = { label: string; url: string };
export type PricingPicture = HomeImage;

/** Icons for the "who it's for" labels under the title. */
export const AUDIENCE_ICONS = {
  home: "House",
  school: "Graduation cap",
  people: "People",
  child: "Child",
  heart: "Heart",
  globe: "Globe",
} as const;
export type AudienceIcon = keyof typeof AUDIENCE_ICONS;

export type PricingAudience = { label: string; icon: AudienceIcon };
export type PricingFeature = { title: string; text: string };

export type PricingContent = {
  hero: {
    eyebrow: string;
    title: StyledText;
    titleStyle: TextStyle;
    /** The small grey words after the title, e.g. ", for now". */
    titleNote: string;
    intro: StyledText;
    audiences: PricingAudience[];
  };
  plan: {
    label: string;
    price: string;
    priceNote: string;
    subline: string;
    features: PricingFeature[];
    button: PricingLink | null;
    footnote: string;
    leftPicture: PricingPicture | null;
    rightPicture: PricingPicture | null;
  };
  notify: {
    show: boolean;
    stickerBig: string;
    stickerSmall: string;
    badge: string;
    heading: StyledText;
    headingStyle: TextStyle;
    text: StyledText;
    placeholder: string;
    buttonLabel: string;
    successMessage: string;
  };
  faqLine: { show: boolean; text: string; link: PricingLink | null };
  seo: { metaTitle: string; metaDescription: string };
};

/** The email box's id, for links such as /pricing#notify. */
export const NOTIFY_ID = "notify";

const t = styledFromText;

export const DEFAULT_PRICING: PricingContent = {
  hero: {
    eyebrow: "Pricing",
    title: t("Families, schools and organisations get full access at no cost"),
    titleStyle: DESIGN_STYLE,
    titleNote: ", for now",
    intro: t("Everything on TerraLearn is open to you today."),
    audiences: [
      { label: "Families", icon: "home" },
      { label: "Schools", icon: "school" },
      { label: "Organisations", icon: "people" },
    ],
  },
  plan: {
    label: "What you get today",
    price: "Free",
    priceNote: "for now",
    subline: "No limits on learning.",
    features: [
      { title: "Access to all videos", text: "Every animated lesson in our library, in every subject." },
      { title: "Access to practice", text: "Questions after each lesson to help ideas stick." },
      { title: "Access to interactive activities", text: "Hands-on tasks that turn watching into doing." },
      { title: "Access to learning insights", text: "See how each learner is getting on, at a glance." },
    ],
    // The learning app (sign-up) isn't online yet, so this opens the
    // Learning Library. Change it in /admin once sign-up is live.
    button: { label: "Start exploring", url: "/explore" },
    footnote: "Works for one child, a whole class or a full programme.",
    leftPicture: { src: "/pages/pricing/taiwo.webp", alt: "", width: 236, height: 900 },
    rightPicture: { src: "/pages/pricing/nini.webp", alt: "", width: 258, height: 900 },
  },
  notify: {
    show: true,
    stickerBig: "25%",
    stickerSmall: "off",
    badge: "Early supporter reward",
    heading: t("Get 25% off when new courses go live"),
    headingStyle: DESIGN_STYLE,
    text: t("Drop your email and we'll let you know before any costs start. You'll also lock in 25% off when our next courses launch."),
    placeholder: "you@example.com",
    buttonLabel: "Notify me",
    successMessage: "You're on the list! We'll be in touch before anything changes.",
  },
  faqLine: { show: true, text: "Got questions about pricing?", link: { label: "Read our FAQs", url: "/faqs" } },
  seo: {
    metaTitle: "Pricing",
    metaDescription: "TerraLearn is free for families, schools and organisations for now. Leave your email to hear before anything changes, and get 25% off new courses.",
  },
};

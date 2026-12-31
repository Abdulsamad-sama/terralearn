/**
 * HOMEPAGE CONTENT — the shape of everything the homepage shows, and the
 * wording it starts with (taken from the Figma design, "TerraLearn
 * Homepage Real", page "Homepage").
 *
 * The words, links, images and style choices are edited in /admin → Home.
 * DEFAULT_HOME is what the page shows until that screen is first saved,
 * and fills in any image that has not been uploaded there.
 *
 * Not here: the header menu, the footer and the FAQ questions and answers
 * (/admin → Navigation, Footer and FAQs). Images in public/pages/home/.
 */

import { DESIGN_STYLE, type TextStyle } from "@/components/pages/site-wide/text-style";

export type HomeImage = {
  /** Path or URL of the image, or null while it is still to be added. */
  src: string | null;
  alt: string;
  width: number;
  height: number;
  /** Name of the layer in Figma, shown on the placeholder of a missing image. */
  figmaLayer?: string;
};

export type HomeLink = { label: string; href: string };

export type HomeFeature = { title: string; body: string; image: HomeImage };

export type HomeContent = {
  hero: {
    headline: string;
    /** Word whose first "o" is drawn as the TerraLearn leaf; null for none. */
    leafWord: string | null;
    headlineStyle: TextStyle;
    primaryButton: HomeLink;
    secondaryButton: HomeLink | null;
    image: HomeImage;
    seriesCard: { status: string; title: string; button: HomeLink } | null;
  };
  ticker: { show: boolean; words: string[]; style: TextStyle };
  offer: {
    show: boolean;
    eyebrow: string;
    heading: string;
    headingStyle: TextStyle;
    featureTitleStyle: TextStyle;
    features: HomeFeature[];
  };
  faq: {
    show: boolean;
    heading: string;
    headingStyle: TextStyle;
    maxItems: number;
    allFaqsLink: HomeLink | null;
    helpBefore: string;
    helpLink: HomeLink | null;
    helpAfter: string;
  };
  closer: {
    show: boolean;
    showSteamBlocks: boolean;
    heading: string;
    headingStyle: TextStyle;
    primaryButton: HomeLink;
    secondaryButton: HomeLink | null;
  };
  seo: { metaTitle: string; metaDescription: string };
};

/** FAQs tagged "General" in /admin → FAQs appear on the homepage. */
export const HOME_FAQ_PLACEMENT = "general";

export const DEFAULT_HERO_IMAGE: HomeImage = {
  src: "/pages/home/hero-boy-block-tower.webp",
  alt: "A smiling boy building a colourful tower of blocks",
  width: 742,
  height: 1000,
  figmaLayer: "Happy Boy Building a Colorful Block Tower 1",
};

export const DEFAULT_FEATURE_IMAGES: readonly HomeImage[] = [
  {
    src: "/pages/home/offer-storyteller.webp",
    alt: "A smiling storyteller sitting on a stool, reading from a physics book",
    width: 623,
    height: 1000,
    figmaLayer: "Smiling Nigerian Storyteller Cutout 1",
  },
  {
    src: "/pages/home/offer-young-scientist.webp",
    alt: "A young scientist in a lab coat and safety goggles pouring a liquid into a flask",
    width: 371,
    height: 997,
    figmaLayer: "Young Scientist Conducting a Lab Experiment 1",
  },
  {
    src: "/pages/home/offer-progress-tablet.webp",
    alt: "A tablet showing a learner's avatar and progress bars for reading, maths and science",
    width: 756,
    height: 1000,
    figmaLayer: "Nini avatar on learning progress tablet 1",
  },
];

export const DEFAULT_HOME: HomeContent = {
  hero: {
    headline: "Learning that goes beyond the classroom.",
    leafWord: "beyond",
    headlineStyle: DESIGN_STYLE,
    primaryButton: { label: "Explore TerraLearn", href: "/explore" },
    secondaryButton: { label: "Book a Demo", href: "/book-a-demo" },
    image: DEFAULT_HERO_IMAGE,
    seriesCard: {
      status: "Available now",
      title: "The SDG Series",
      button: { label: "Watch preview", href: "/explore" },
    },
  },
  ticker: {
    show: true,
    words: ["Watch", "Explore", "Apply", "Wonder", "Build", "Create", "Discover"],
    style: DESIGN_STYLE,
  },
  offer: {
    show: true,
    eyebrow: "What we offer",
    heading: "Everything a curious child needs, in one place",
    headingStyle: DESIGN_STYLE,
    featureTitleStyle: DESIGN_STYLE,
    features: [
      {
        title: "Animated learning series",
        body: "Original animated series featuring relatable characters and aligned with school curricula.",
        image: DEFAULT_FEATURE_IMAGES[0]!,
      },
      {
        title: "Interactive activities",
        body: "Short, guided activities that encourage children to explore, experiment and apply what they learn to real-world situations.",
        image: DEFAULT_FEATURE_IMAGES[1]!,
      },
      {
        title: "Learning progress tracking",
        body: "Clear insights for parents and facilitators into children's learning progress, understanding and areas for improvement.",
        image: DEFAULT_FEATURE_IMAGES[2]!,
      },
    ],
  },
  faq: {
    show: true,
    heading: "Frequently asked questions",
    headingStyle: DESIGN_STYLE,
    maxItems: 6,
    allFaqsLink: { label: "See all FAQs", href: "/faqs" },
    helpBefore: "Can’t find what you’re looking for? ",
    helpLink: { label: "Send us a message", href: "/contact" },
    helpAfter: " and we’ll be happy to help.",
  },
  closer: {
    show: true,
    showSteamBlocks: true,
    heading: "Ready to take learning beyond the classroom?",
    headingStyle: DESIGN_STYLE,
    primaryButton: { label: "Get started", href: "/get-involved" },
    secondaryButton: { label: "Book a demo", href: "/book-a-demo" },
  },
  seo: {
    metaTitle: "TerraLearn",
    metaDescription:
      "TerraLearn makes environmental and developmental education engaging, accessible and relevant to young people through powerful stories and media.",
  },
};

/** The five coloured S-T-E-A-M blocks above the closing heading (part of the design). */
export const steamBlocks = [
  { letter: "S", subject: "Science", tone: "sea" },
  { letter: "T", subject: "Technology", tone: "blue" },
  { letter: "E", subject: "Engineering", tone: "rust" },
  { letter: "A", subject: "Arts", tone: "orange" },
  { letter: "M", subject: "Mathematics", tone: "beige" },
] as const;

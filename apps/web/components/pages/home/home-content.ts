/**
 * HOMEPAGE WORDS, LINKS AND IMAGES — taken from the Figma design
 * ("TerraLearn Homepage Real", page "Homepage").
 *
 * Everything the homepage says lives in this one file, so it is easy to
 * find and change. The header menu, footer and FAQ answers are NOT here:
 * they come from the CMS (Navigation, Footer and FAQs in /admin).
 *
 * Images: an illustration with `src: null` shows a labelled placeholder
 * until the image is exported from Figma and saved in
 * public/pages/home/ (see the README there).
 */

export type HomeImage = {
  /** Path under /public, or null while the image is still to be added. */
  src: string | null;
  alt: string;
  width: number;
  height: number;
  /** Name of the layer in Figma, so the right image is exported. */
  figmaLayer: string;
};

export type HomeLink = { label: string; href: string };

export const homeHero = {
  titleBefore: "Learning that goes ",
  titleHighlight: "beyond",
  titleAfter: " the classroom.",
  primaryCta: { label: "Explore TerraLearn", href: "/explore" },
  secondaryCta: { label: "Book a Demo", href: "/contact" },
  image: {
    src: null,
    alt: "A smiling boy building a colourful tower of blocks",
    width: 445,
    height: 473,
    figmaLayer: "Happy Boy Building a Colorful Block Tower 1",
  },
  seriesCard: {
    status: "Available now",
    title: "The SDG Series",
    cta: { label: "Watch preview", href: "/explore" },
  },
} satisfies {
  titleBefore: string;
  titleHighlight: string;
  titleAfter: string;
  primaryCta: HomeLink;
  secondaryCta: HomeLink;
  image: HomeImage;
  seriesCard: { status: string; title: string; cta: HomeLink };
};

/** Words in the moving strip under the hero, in order. */
export const homeTickerWords = [
  "Watch",
  "Explore",
  "Apply",
  "Wonder",
  "Build",
  "Create",
  "Discover",
] as const;

export type HomeFeature = {
  title: string;
  body: string;
  image: HomeImage;
};

export const homeOffer = {
  eyebrow: "What we offer",
  heading: "Everything a curious child needs, in one place",
  features: [
    {
      title: "Animated learning series",
      body: "Original animated series featuring relatable characters and aligned with school curricula.",
      image: {
        src: null,
        alt: "A smiling storyteller sitting on a stool, reading from a physics book",
        width: 347,
        height: 520,
        figmaLayer: "Smiling Nigerian Storyteller Cutout 1",
      },
    },
    {
      title: "Interactive activities",
      body: "Short, guided activities that encourage children to explore, experiment and apply what they learn to real-world situations.",
      image: {
        src: null,
        alt: "A young scientist in a lab coat and safety goggles pouring a liquid into a flask",
        width: 489,
        height: 869,
        figmaLayer: "Young Scientist Conducting a Lab Experiment 1",
      },
    },
    {
      title: "Learning progress tracking",
      body: "Clear insights for parents and facilitators into children's learning progress, understanding and areas for improvement.",
      image: {
        src: null,
        alt: "A tablet showing Nini's avatar and progress bars for three subjects",
        width: 408,
        height: 447,
        figmaLayer: "Nini avatar on learning progress tablet 1",
      },
    },
  ],
} satisfies { eyebrow: string; heading: string; features: HomeFeature[] };

export const homeFaq = {
  heading: "Frequently asked questions",
  /** FAQs tagged "General" in /admin → FAQs appear here, in sort order. */
  placement: "general",
  maxItems: 6,
  helpBefore: "Can’t find what you’re looking for? ",
  helpLink: { label: "Send us a message", href: "/contact" },
  helpAfter: " and we’ll be happy to help.",
} as const;

export const homeCloser = {
  heading: "Ready to take learning beyond the classroom?",
  primaryCta: { label: "Get started", href: "/get-involved" },
  secondaryCta: { label: "Book a demo", href: "/contact" },
} satisfies { heading: string; primaryCta: HomeLink; secondaryCta: HomeLink };

/** The five coloured S-T-E-A-M blocks above the closing heading. */
export const steamBlocks = [
  { letter: "S", subject: "Science", tone: "sea" },
  { letter: "T", subject: "Technology", tone: "blue" },
  { letter: "E", subject: "Engineering", tone: "rust" },
  { letter: "A", subject: "Arts", tone: "orange" },
  { letter: "M", subject: "Mathematics", tone: "beige" },
] as const;

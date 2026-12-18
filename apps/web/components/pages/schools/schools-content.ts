import type { HomeImage } from "@/components/pages/home/home-content";
import { DESIGN_STYLE, type TextStyle } from "@/components/pages/site-wide/text-style";
import { styledFromText, type StyledText } from "@/components/pages/site-wide/styled-text-data";

/**
 * SCHOOLS & ORGANISATIONS PAGE (/partners) — the shape of its content and
 * the approved wording (“TerraLearn Schools and Organisations – Visual
 * Layout” Word document, Dec 2026).
 *
 * The words are edited in /admin → Schools & Organisations. DEFAULT_SCHOOLS
 * is what that screen starts with, and what the page shows until it is
 * first saved.
 */

/** The icons an editor can pick for a point (lucide icons, drawn in schools-page.tsx). */
export const POINT_ICONS = {
  book: "Open book",
  flask: "Science flask",
  bulb: "Light bulb (idea)",
  chart: "Rising chart (progress)",
  globe: "Globe",
  people: "People",
  film: "Film (animation)",
  layers: "Layers (scale)",
  school: "School building",
  graduation: "Graduation cap",
  heart: "Handshake heart (partnership)",
  sprout: "Sprout (growth)",
  puzzle: "Puzzle piece",
  palette: "Paint palette (arts)",
  calculator: "Calculator (maths)",
  atom: "Atom (science)",
  laptop: "Laptop",
  megaphone: "Megaphone (awareness)",
  recycle: "Recycle",
  star: "Star",
} as const;

export type PointIcon = keyof typeof POINT_ICONS;

export const ICON_COLOURS = {
  blue: { label: "TerraLearn blue", className: "text-tl-blue" },
  green: { label: "Green", className: "text-tl-sea" },
  orange: { label: "Orange", className: "text-tl-orange" },
  clay: { label: "Clay brown", className: "text-tl-clay" },
  rust: { label: "Rust red", className: "text-tl-rust" },
} as const;

export type IconColour = keyof typeof ICON_COLOURS;

export type SchoolsLink = { label: string; url: string };
export type SchoolsPicture = HomeImage;

export type SchoolsPoint = { icon: PointIcon; colour: IconColour; title: string; text: StyledText };

export type AudienceSection = {
  show: boolean;
  /** Small label above the heading, e.g. "For Schools". */
  label: string;
  heading: StyledText;
  headingStyle: TextStyle;
  intro: StyledText;
  points: SchoolsPoint[];
  /** Optional extra heading and text next to the picture. */
  extraHeading: StyledText;
  extraText: StyledText;
  picture: SchoolsPicture | null;
  button: SchoolsLink | null;
};

export type SchoolsContent = {
  hero: {
    title: StyledText;
    titleStyle: TextStyle;
    lead: StyledText;
    text: StyledText;
    primaryButton: SchoolsLink;
    secondaryButton: SchoolsLink | null;
  };
  schools: AudienceSection;
  organisations: AudienceSection;
  closer: {
    show: boolean;
    heading: StyledText;
    headingStyle: TextStyle;
    text: StyledText;
    button: SchoolsLink;
    picture: SchoolsPicture | null;
  };
  seo: { metaTitle: string; metaDescription: string };
};

/** Anchors for the two audience sections, e.g. /partners#for-schools. */
export const SECTION_IDS = { schools: "for-schools", organisations: "for-organisations" } as const;

/** Built-in pictures, used when none is uploaded in /admin. */
export const DEFAULT_PICTURES = {
  schools: {
    src: "/pages/schools/teacher-mr-adeyemi.webp",
    alt: "Mr Adeyemi, a smiling teacher, sitting on a stool and reading from a Basic Science book",
    width: 640,
    height: 966,
    figmaLayer: "Schools › For Schools picture",
  },
  organisations: {
    src: "/pages/schools/community-around-the-globe.webp",
    alt: "Children and adults from a community standing together around a large globe showing Africa",
    width: 1200,
    height: 800,
    figmaLayer: "Schools › For Organisations picture",
  },
  closer: {
    src: "/pages/schools/nini-celebrating.webp",
    alt: "Nini, a girl in a hijab, cheering with both hands up among colourful confetti",
    width: 640,
    height: 698,
    figmaLayer: "Schools › closing picture",
  },
} satisfies Record<string, SchoolsPicture>;

const t = styledFromText;

export const DEFAULT_SCHOOLS: SchoolsContent = {
  hero: {
    title: t("Bring meaningful learning to more children."),
    titleStyle: DESIGN_STYLE,
    lead: t(
      "Equip children with the knowledge, creativity and practical skills to understand the world around them and contribute to their communities.",
    ),
    text: t(
      "TerraLearn provides schools and organisations with curriculum-linked animated learning series and interactive resources that make Science, Technology, Engineering, Arts, and Mathematics (STEAM) more engaging, accessible and relevant to children's everyday lives.",
    ),
    primaryButton: { label: "Book a Demo", url: "/contact" },
    secondaryButton: { label: "Partner with Us", url: `/partners#${SECTION_IDS.organisations}` },
  },
  schools: {
    show: true,
    label: "For Schools",
    heading: t("Bring classroom concepts to life."),
    headingStyle: DESIGN_STYLE,
    intro: t(
      "TerraLearn complements existing classroom instruction by providing educational resources that encourage students to explore, question, experiment and apply what they learn.",
    ),
    points: [
      {
        icon: "book",
        colour: "blue",
        title: "Curriculum-linked content",
        text: t(
          "Reinforce classroom lessons through animated learning series that connect educational concepts to everyday experiences.",
        ),
      },
      {
        icon: "flask",
        colour: "green",
        title: "Active student participation",
        text: t("Encourage curiosity, exploration and experimentation through guided interactive activities."),
      },
      {
        icon: "bulb",
        colour: "orange",
        title: "Skills beyond examinations",
        text: t(
          "Create opportunities for students to develop creativity, critical thinking, scientific reasoning and problem-solving skills.",
        ),
      },
      {
        icon: "chart",
        colour: "blue",
        title: "Learning progress insights",
        text: t(
          "Gain a clearer understanding of students' learning progress and areas where additional support may be needed.",
        ),
      },
    ],
    extraHeading: t("Designed with educators in mind"),
    extraText: t(
      "Our resources can be integrated into existing teaching programmes without replacing the school curriculum. Teachers can incorporate TerraLearn into regular classroom lessons, science clubs, after-school enrichment programmes and independent learning activities.",
    ),
    picture: DEFAULT_PICTURES.schools,
    button: { label: "Bring TerraLearn to Your School", url: "/contact" },
  },
  organisations: {
    show: true,
    label: "For Organisations",
    heading: t("Extend the reach and impact of your educational programmes."),
    headingStyle: DESIGN_STYLE,
    intro: t(
      "Whether you are promoting environmental awareness, advancing educational access or developing young people's skills, TerraLearn provides a creative approach to communicating complex ideas and engaging children in meaningful learning experiences.\nWe welcome collaborations with NGOs, foundations, government institutions, libraries and other organisations working in education and youth development.",
    ),
    points: [
      {
        icon: "globe",
        colour: "green",
        title: "Education and awareness",
        text: t(
          "Communicate important topics such as climate change, sustainability, science and social development through relatable stories and interactive content.",
        ),
      },
      {
        icon: "people",
        colour: "blue",
        title: "Community engagement",
        text: t(
          "Incorporate educational resources into community outreach, youth development initiatives and extracurricular programmes.",
        ),
      },
      {
        icon: "film",
        colour: "orange",
        title: "Custom educational content",
        text: t(
          "Collaborate with TerraLearn to develop culturally relevant animated content tailored to your organisation's educational objectives.",
        ),
      },
      {
        icon: "layers",
        colour: "green",
        title: "Scalable educational resources",
        text: t(
          "Extend learning opportunities across multiple schools, communities and programme locations through reusable digital resources.",
        ),
      },
    ],
    extraHeading: [],
    extraText: [],
    picture: DEFAULT_PICTURES.organisations,
    button: { label: "Explore Partnership Opportunities", url: "/get-involved" },
  },
  closer: {
    show: true,
    heading: t("Bring TerraLearn to your school or organisation."),
    headingStyle: DESIGN_STYLE,
    text: t(
      "Our team is here to help you find the right learning solution for your students, educators and communities.",
    ),
    button: { label: "Request a Meeting", url: "/contact" },
    picture: DEFAULT_PICTURES.closer,
  },
  seo: {
    metaTitle: "Schools & Organisations",
    metaDescription:
      "Curriculum-linked animated series and interactive STEAM resources for schools, NGOs, foundations and other organisations. Book a demo with TerraLearn.",
  },
};

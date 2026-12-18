import type { HomeImage } from "@/components/pages/home/home-content";

/**
 * ABOUT US PAGE — the shape of its content, and the approved wording
 * (About Us Word document, Dec 2026).
 *
 * The words are edited in /admin → About Us. DEFAULT_ABOUT is what that
 * screen starts with, and what the page shows until it is first saved.
 */

export type AboutLink = { label: string; url: string };

export type AboutApproachPoint = {
  title: string;
  /** The whole sentence. */
  text: string;
  /** Words inside `text` that become a link (optional). */
  linkWords: string | null;
  linkUrl: string | null;
};

export type AboutPicture = { src: string; alt: string; width: number; height: number };

export type AboutContent = {
  hero: {
    eyebrow: string;
    title: string;
    quote: string;
    intro: string;
    /** Words inside `intro` shown in bold (optional). */
    introBold: string | null;
  };
  why: {
    heading: string;
    paragraphs: string[];
    /** Word shown in bold clay brown wherever it appears (optional). */
    highlight: string | null;
  };
  approach: { heading: string; intro: string; points: AboutApproachPoint[] };
  /** Picture after "The science behind our approach", or null for none. */
  picture: AboutPicture | null;
  mission: { heading: string; text: string };
  vision: { heading: string; text: string };
  closer: { heading: string; text: string; primaryButton: AboutLink; secondaryButton: AboutLink | null };
  seo: { metaTitle: string; metaDescription: string };
};

/** Built-in picture, used when none is uploaded in /admin → About Us. */
export const DEFAULT_ABOUT_PICTURE: AboutPicture & Pick<HomeImage, "figmaLayer"> = {
  src: "/pages/home/offer-young-scientist.webp",
  alt: "A young scientist in a lab coat and safety goggles pouring a liquid into a flask",
  width: 371,
  height: 997,
  figmaLayer: "About › picture after the approach",
};

export const DEFAULT_ABOUT: AboutContent = {
  hero: {
    eyebrow: "About Us",
    title: "Rethinking how children learn.",
    quote:
      "Education should equip children with the knowledge, skills and confidence to understand the world around them and actively participate in shaping it.",
    intro:
      "TerraLearn is an educational media and interactive learning platform designed to bridge the gap between classroom learning and real-world application for children aged 5 to 17. We use original African animated stories, curriculum-linked content, and interactive learning experiences to bring Science, Technology, Engineering, Arts, and Mathematics (STEAM) closer to children's everyday lives.",
    introBold: "Science, Technology, Engineering, Arts, and Mathematics (STEAM)",
  },
  why: {
    heading: "Why we exist",
    paragraphs: [
      "Across many classrooms, science and technical subjects are taught through lectures and textbooks, with students expected to memorize information and reproduce it during examinations. There is little room for experimentation and interactive learning.",
      "The ability to recall information is an important part of education. However, knowing and understanding its application in everyday life or using that knowledge to solve a problem is Gold.",
      "TerraLearn was created to help bridge this gap by making learning more practical, participatory and connected to the experiences of children.",
    ],
    highlight: "Gold.",
  },
  approach: {
    heading: "The science behind our approach",
    intro:
      "At TerraLearn, our approach is informed by research on how children acquire, understand and apply knowledge.",
    points: [
      {
        title: "Learning through storytelling",
        text: "Research shows that embedding scientific explanations within stories can help children apply scientific knowledge to practical tasks.",
        linkWords: "Research shows",
        linkUrl: "https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2020.01016",
      },
      {
        title: "Learning by doing",
        text: "Guided play and active exploration can support children's mathematical reasoning, problem-solving, and cognitive development.",
        linkWords: "Guided play and active exploration",
        linkUrl: "https://pubmed.ncbi.nlm.nih.gov/35018635/",
      },
      {
        title: "Learning through cultural relevance",
        text: "Children's cultural backgrounds and prior experiences influence how they understand and connect with new information.",
        linkWords: "cultural backgrounds and prior experiences",
        linkUrl: "https://www.nationalacademies.org/read/24783/",
      },
      {
        title: "Learning through real-world application",
        text: "Applying knowledge in different contexts helps learners move beyond memorization and develop the ability to solve unfamiliar problems.",
        linkWords: "Applying knowledge in different contexts",
        linkUrl: "https://www.nationalacademies.org/read/10019/chapter",
      },
    ],
  },
  picture: DEFAULT_ABOUT_PICTURE,
  mission: {
    heading: "Our mission",
    text: "To strengthen education through culturally relevant storytelling and interactive learning experiences that connect classroom knowledge to real-world application.",
  },
  vision: {
    heading: "Our vision",
    text: "A world where every child has the opportunity to develop the curiosity, creativity, critical thinking and practical skills needed to shape their future.",
  },
  closer: {
    heading: "Supporting learning beyond the classroom",
    text: "We believe meaningful education is a shared responsibility. Our platform is designed to complement classroom instruction and support parents, educators, schools and institutional partners in creating enriching learning experiences for children.",
    primaryButton: { label: "Book a Demo", url: "/contact" },
    secondaryButton: { label: "Explore TerraLearn", url: "/explore" },
  },
  seo: {
    metaTitle: "About Us",
    metaDescription:
      "TerraLearn uses African animated stories and interactive learning to connect classroom STEAM knowledge to real-world application.",
  },
};

import type { HomeImage } from "@/components/pages/home/home-content";

/**
 * ABOUT US PAGE WORDS AND LINKS — from the About Us Word document
 * (Dec 2026). Everything the About page says lives in this one file.
 */

export type AboutLink = { label: string; href: string };

export const aboutHero = {
  eyebrow: "About Us",
  titleBefore: "Rethinking how children ",
  titleHighlight: "learn",
  titleAfter: ".",
  quote:
    "Education should equip children with the knowledge, skills and confidence to understand the world around them and actively participate in shaping it.",
};

export const aboutIntro = {
  before:
    "TerraLearn is an educational media and interactive learning platform designed to bridge the gap between classroom learning and real-world application for children aged 5 to 17. We use original African animated stories, curriculum-linked content, and interactive learning experiences to bring ",
  steam: "Science, Technology, Engineering, Arts, and Mathematics (STEAM)",
  after: " closer to children's everyday lives.",
};

export const aboutWhy = {
  heading: "Why we exist",
  paragraphs: [
    "Across many classrooms, science and technical subjects are taught through lectures and textbooks, with students expected to memorize information and reproduce it during examinations. There is little room for experimentation and interactive learning.",
  ],
  goldBefore:
    "The ability to recall information is an important part of education. However, knowing and understanding its application in everyday life or using that knowledge to solve a problem is ",
  goldWord: "Gold.",
  closing:
    "TerraLearn was created to help bridge this gap by making learning more practical, participatory and connected to the experiences of children.",
};

export type ApproachTone = "sea" | "blue" | "rust" | "orange";

export const aboutApproach = {
  heading: "The science behind our approach",
  intro:
    "At TerraLearn, our approach is informed by research on how children acquire, understand and apply knowledge.",
  pillars: [
    {
      number: "01",
      tone: "sea",
      title: "Learning through storytelling",
      before: "",
      linkText: "Research shows",
      after:
        " that embedding scientific explanations within stories can help children apply scientific knowledge to practical tasks.",
      href: "https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2020.01016",
    },
    {
      number: "02",
      tone: "blue",
      title: "Learning by doing",
      before: "",
      linkText: "Guided play and active exploration",
      after: " can support children's mathematical reasoning, problem-solving, and cognitive development.",
      href: "https://pubmed.ncbi.nlm.nih.gov/35018635/",
    },
    {
      number: "03",
      tone: "rust",
      title: "Learning through cultural relevance",
      before: "Children's ",
      linkText: "cultural backgrounds and prior experiences",
      after: " influence how they understand and connect with new information.",
      href: "https://www.nationalacademies.org/read/24783/",
    },
    {
      number: "04",
      tone: "orange",
      title: "Learning through real-world application",
      before: "",
      linkText: "Applying knowledge in different contexts",
      after:
        " helps learners move beyond memorization and develop the ability to solve unfamiliar problems.",
      href: "https://www.nationalacademies.org/read/10019/chapter",
    },
  ],
} satisfies {
  heading: string;
  intro: string;
  pillars: {
    number: string;
    tone: ApproachTone;
    title: string;
    before: string;
    linkText: string;
    after: string;
    href: string;
  }[];
};

export const aboutMission = {
  label: "Our mission",
  text: "To strengthen education through culturally relevant storytelling and interactive learning experiences that connect classroom knowledge to real-world application.",
};

export const aboutVision = {
  label: "Our vision",
  text: "A world where every child has the opportunity to develop the curiosity, creativity, critical thinking and practical skills needed to shape their future.",
};

export const aboutCloser = {
  heading: "Supporting learning beyond the classroom",
  body: "We believe meaningful education is a shared responsibility. Our platform is designed to complement classroom instruction and support parents, educators, schools and institutional partners in creating enriching learning experiences for children.",
  audiences: ["Parents", "Educators", "Schools", "Institutional partners"],
  primaryCta: { label: "Book a Demo", href: "/contact" },
  secondaryCta: { label: "Explore TerraLearn", href: "/explore" },
} satisfies {
  heading: string;
  body: string;
  audiences: string[];
  primaryCta: AboutLink;
  secondaryCta: AboutLink;
};

/**
 * Pictures shown between sections. For now these reuse two homepage
 * illustrations (public/pages/home/); swap in About-page artwork here.
 */
export const aboutImages = {
  afterIntro: {
    src: "/pages/home/offer-storyteller.webp",
    alt: "A smiling storyteller sitting on a stool, reading from a physics book",
    width: 623,
    height: 1000,
    figmaLayer: "About › picture after the introduction",
  },
  afterApproach: {
    src: "/pages/home/offer-young-scientist.webp",
    alt: "A young scientist in a lab coat and safety goggles pouring a liquid into a flask",
    width: 371,
    height: 997,
    figmaLayer: "About › picture after the approach",
  },
} satisfies Record<string, HomeImage>;

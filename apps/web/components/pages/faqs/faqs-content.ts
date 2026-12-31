import { styledFromText, type StyledParagraph, type StyledText } from "@/components/pages/site-wide/styled-text-data";
import { DESIGN_STYLE, type TextStyle } from "@/components/pages/site-wide/text-style";

/**
 * FAQs page (/faqs) — the shape of its content and the approved wording it
 * starts with (from "TerraLearn FAQs", Dec 2026). The words are edited in
 * /admin → FAQs page; this file only holds the starting point.
 */

export type FaqsLink = { label: string; url: string };

export type FaqItem = { question: string; answer: StyledText };

/** The four groups of questions, in page order. Their keys are the page anchors' names. */
export const FAQ_GROUP_KEYS = ["general", "parents", "schools", "gettingStarted"] as const;
export type FaqGroupKey = (typeof FAQ_GROUP_KEYS)[number];

/** Anchors, e.g. /faqs#for-parents (as in the draft's topic links). */
export const FAQ_GROUP_IDS: Record<FaqGroupKey, string> = {
  general: "general",
  parents: "for-parents",
  schools: "schools-organisations",
  gettingStarted: "getting-started",
};

export const FAQ_TOPICS_ID = "faq-topics";

export type FaqGroup = {
  show: boolean;
  title: string;
  titleStyle: TextStyle;
  questions: FaqItem[];
};

export type FaqsContent = {
  hero: { title: StyledText; titleStyle: TextStyle; intro: StyledText };
  groups: Record<FaqGroupKey, FaqGroup>;
  closer: { show: boolean; heading: StyledText; headingStyle: TextStyle; text: StyledText; button: FaqsLink };
  seo: { metaTitle: string; metaDescription: string };
};

const t = styledFromText;

/** One paragraph made of plain words and linked words: answer("See our ", ["Privacy Policy", "/privacy"], ".") */
function answer(...parts: (string | [text: string, href: string])[]): StyledText {
  const paragraph: StyledParagraph = parts.map((part) => {
    const [text, href] = typeof part === "string" ? [part, null] : part;
    return { kind: "text", text, bold: false, italic: false, underline: false, strike: false, colour: null, font: null, size: null, href };
  });
  return [paragraph];
}

const q = (question: string, reply: StyledText): FaqItem => ({ question, answer: reply });

const group = (title: string, questions: FaqItem[]): FaqGroup => ({ show: true, title, titleStyle: DESIGN_STYLE, questions });

export const DEFAULT_FAQS: FaqsContent = {
  hero: {
    title: t("Frequently Asked Questions"),
    titleStyle: DESIGN_STYLE,
    intro: t("Everything you need to know about learning with TerraLearn and getting started."),
  },
  groups: {
    general: group("General", [
      q(
        "What age groups or school levels is TerraLearn designed for?",
        t("Our learning experiences are designed for children aged 5 to 17, with content developed for different stages of learning, particularly primary and secondary school."),
      ),
      q(
        "What subjects does TerraLearn cover?",
        t("TerraLearn focuses on Science, Technology, Engineering, Arts, and Mathematics (STEAM), alongside sustainability, environmental issues and other real-world development topics. Our library is growing, with the Sustainable Development Goals (SDG) series currently available."),
      ),
      q(
        "How is TerraLearn different from traditional learning platforms?",
        t("We make learning fun and engaging through characters children can relate to, animated storytelling and interactive learning experiences."),
      ),
      q(
        "Is TerraLearn based on the school curriculum?",
        t("Yes. Our curriculum-based content is designed to reinforce concepts taught in schools while encouraging children to explore how they apply in everyday life."),
      ),
      q(
        "Does TerraLearn's learning approach work?",
        answer(
          "Research shows that ",
          ["guided exploration", "https://doi.org/10.3102/0034654315627366"],
          " can improve learning outcomes, and that ",
          ["scientific storytelling paired with discussion", "https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2020.01016/full"],
          " can support children's understanding. TerraLearn draws on this research in developing our learning experiences. Learn more about the science behind our approach on our ",
          ["About Us page", "/about"],
          ".",
        ),
      ),
    ]),
    parents: group("For Parents", [
      q(
        "Can my child use TerraLearn at home?",
        t("Yes. Children can explore our learning series and interactive activities from home at their own pace, and revisit content whenever they need to."),
      ),
      q("Can multiple children use one parent account?", t("Yes. You can use one parent account to manage learning for multiple children.")),
      q(
        "Can I monitor my child's learning progress?",
        t("Yes. Learning progress tracking gives parents insights into their child's learning journey and areas where additional support may be needed."),
      ),
      q(
        "How is my child's personal information protected?",
        answer(
          "We are committed to protecting children's privacy. For details about the information we collect, how it is used and the choices available to parents and guardians, please refer to our ",
          ["Privacy Policy", "/privacy"],
          ".",
        ),
      ),
    ]),
    schools: group("Schools & Organisations", [
      q(
        "How can schools use TerraLearn in the classroom?",
        t("Schools can incorporate TerraLearn into regular lessons, science clubs, extracurricular programmes and independent learning activities to complement existing teaching methods."),
      ),
      q(
        "Are resources available to help teachers and facilitators?",
        t("Yes. We provide facilitation resources to support teachers and other facilitators in using TerraLearn's learning content and activities."),
      ),
      q(
        "Can NGOs and other organisations use TerraLearn?",
        t("Yes. NGOs, foundations, libraries, government institutions and other organisations can use TerraLearn to support their educational programmes and community outreach."),
      ),
      q(
        "Can TerraLearn develop customised educational content?",
        t("Yes. We welcome collaborations with organisations interested in developing original animated educational content tailored to their programme objectives and target audiences."),
      ),
      q(
        "Do schools and organisations receive onboarding support?",
        t("Yes. We provide onboarding support to help schools and organisations get started and integrate TerraLearn into their educational programmes."),
      ),
    ]),
    gettingStarted: group("Getting Started", [
      q("What devices can children use to access TerraLearn?", t("Children can access TerraLearn on a laptop, tablet or mobile phone.")),
      q(
        "Do children need special equipment or learning kits?",
        t("No. TerraLearn's interactive activities are digital, so there is no need to purchase a physical learning kit."),
      ),
      q(
        "How do I get started with TerraLearn?",
        answer("Select ", ["Sign Up", "/get-involved"], " and choose the account type that suits you, whether you are a parent, school or organisation."),
      ),
      q(
        "How much does TerraLearn cost?",
        answer("Visit our ", ["Pricing page", "/pricing"], " to explore the available plans and choose an option that suits your needs."),
      ),
      q("Can I cancel my subscription at any time?", t("Yes. You can cancel your subscription at any time.")),
      q(
        "Can I see how TerraLearn works before signing up?",
        answer("Yes. You can watch a preview of our animated learning series or ", ["book a demo", "/book-a-demo"], " to explore how TerraLearn works."),
      ),
    ]),
  },
  closer: {
    show: true,
    heading: t("Still have questions?"),
    headingStyle: DESIGN_STYLE,
    text: t("We're here to help you find the right learning solution for your child, school or organisation."),
    button: { label: "Contact Us", url: "/contact" },
  },
  seo: {
    metaTitle: "FAQs",
    metaDescription:
      "Answers about TerraLearn: ages and subjects, learning at home, using TerraLearn in schools and organisations, devices, pricing and getting started.",
  },
};

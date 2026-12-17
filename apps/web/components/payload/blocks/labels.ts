import type { Page } from "@/payload-types";

type PageBlock = NonNullable<Page["sections"]>[number];
type PageBlockType = PageBlock["blockType"];

const labels = {
  hero: "Hero",
  richText: "Rich text",
  textMedia: "Text and media",
  featuredVideo: "Featured video",
  videoRow: "Video row",
  announcements: "Announcements",
  programs: "Events and campaigns",
  faq: "FAQ",
  testimonials: "Testimonials",
  logoStrip: "Partner logos",
  schoolsPartners: "Schools and partners",
  newsletterCta: "Newsletter call to action",
  contactForm: "Contact form",
  comingSoon: "Coming soon",
  ctaBanner: "Call to action banner",
  marquee: "Ticker strip",
  stepsGrid: "Steps & feature cards",
  subjectsList: "Subjects & feature list",
  mascotGrid: "Team & mascot cards",
  pathwayCards: "Audience pathway cards",
  pricingCards: "Pricing comparison cards",
} satisfies Record<PageBlockType, string>;

export function withPageSectionLabels(sections: Page["sections"]): Page["sections"] {
  if (!sections) return sections;
  return sections.map((section) => {
    const heading = Reflect.get(section, "heading");
    const title = Reflect.get(section, "title");
    const subheading = Reflect.get(section, "subheading");
    const summary = [heading, title, subheading].find((value): value is string => typeof value === "string" && value.trim().length > 0);
    const primaryText = summary ? ` — ${summary.trim().slice(0, 64)}` : "";
    return { ...section, blockName: `${labels[section.blockType]}${primaryText}` };
  });
}

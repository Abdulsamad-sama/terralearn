import { getPayload } from "payload";
import { config as loadDotEnv } from "dotenv";
import type { Page } from "@/payload-types";

loadDotEnv({ path: ".env", quiet: true });
loadDotEnv({ path: ".env.local", override: true, quiet: true });

function richText(blocks: { type: "heading" | "paragraph"; text: string; tag?: "h2" | "h3" | "h4" }[]) {
  return {
    root: {
      type: "root",
      direction: null,
      format: "" as const,
      indent: 0,
      version: 1,
      children: blocks.map((block) => block.type === "heading"
        ? {
            type: "heading",
            tag: block.tag ?? "h2",
            direction: null,
            format: "",
            indent: 0,
            version: 1,
            children: [{ type: "text", text: block.text, detail: 0, format: 0, mode: "normal", style: "", version: 1 }],
          }
        : {
            type: "paragraph",
            direction: null,
            format: "",
            indent: 0,
            version: 1,
            children: [{ type: "text", text: block.text, detail: 0, format: 0, mode: "normal", style: "", version: 1 }],
          }),
    },
  };
}

type SeedPage = {
  title: string;
  slug: string;
  metaTitle: string;
  metaDescription: string;
  sections: NonNullable<Page["sections"]>;
};

const pages: SeedPage[] = [
  {
    title: "About TerraLearn",
    slug: "about",
    metaTitle: "About TerraLearn",
    metaDescription: "Learn about TerraLearn and our storytelling approach to environmental and developmental education.",
    sections: [
      {
        blockType: "hero",
        heading: "Education that reflects the world.",
        subheading: "We believe that environmental and developmental education becomes more meaningful when young people can see themselves, their communities and their future in the story.",
        primaryLink: { label: "Explore stories", url: "/explore" },
        secondaryLink: { label: "Get involved", url: "/get-involved" },
      },
      {
        blockType: "richText",
        content: richText([
          { type: "heading", text: "Why TerraLearn?" },
          { type: "paragraph", text: "Our approach to education is built on three core pillars designed specifically for young minds." },
          { type: "heading", tag: "h3", text: "Storytelling" },
          { type: "paragraph", text: "Complex ideas become memorable when they are connected to stories. We use narrative and visual media to break down big concepts." },
          { type: "heading", tag: "h3", text: "African context" },
          { type: "paragraph", text: "Learning should reflect the places and realities young people know. Our content is rooted in African environments and experiences." },
          { type: "heading", tag: "h3", text: "Action" },
          { type: "paragraph", text: "Knowledge should help young people understand and participate in change. We focus on agency and positive impact." },
          { type: "heading", tag: "h2", text: "Our Team" },
          { type: "paragraph", text: "The educators, creators, and builders behind TerraLearn." },
        ]),
      },
      { blockType: "ctaBanner", heading: "Be part of the story.", text: "Explore our growing library and find a way to join the TerraLearn community.", link: { label: "Get involved", url: "/get-involved" } },
    ],
  },
  {
    title: "Impact",
    slug: "impact",
    metaTitle: "TerraLearn Impact",
    metaDescription: "How TerraLearn is making a difference through storytelling and education.",
    sections: [
      { blockType: "hero", heading: "Measuring what matters.", subheading: "TerraLearn's mission is to make environmental and developmental education engaging, accessible, and relevant to young people across Africa.", primaryLink: { label: "Partner with us", url: "/partners" }, secondaryLink: { label: "Get involved", url: "/get-involved" } },
      { blockType: "richText", content: richText([
        { type: "heading", text: "Our Vision for Impact" },
        { type: "paragraph", text: "We are building a platform that transforms how young people engage with the world's most important challenges." },
        { type: "heading", tag: "h3", text: "Empowering the Next Generation" },
        { type: "paragraph", text: "By contextualizing global environmental and developmental issues through African stories, we empower young people to see themselves as agents of change in their communities." },
        { type: "heading", tag: "h3", text: "Reaching Communities" },
        { type: "paragraph", text: "We are actively working to partner with schools, libraries, and organizations to bring our content to as many young minds as possible, starting in Nigeria and expanding across the continent." },
      ]) },
      { blockType: "ctaBanner", heading: "Join us on this journey.", text: "We are just getting started. If you share our vision for engaging, culturally relevant education, there are many ways to get involved.", link: { label: "Get involved", url: "/get-involved" } },
    ],
  },
  {
    title: "Schools & Partners",
    slug: "partners",
    metaTitle: "Schools & Partners",
    metaDescription: "Collaborate with TerraLearn as a school or partner organization.",
    sections: [
      { blockType: "hero", heading: "Bring TerraLearn into your community.", subheading: "We are actively looking for schools, libraries, NGOs, and public institutions to partner with us as we expand our educational programs.", primaryLink: { label: "Start a conversation", url: "/contact" }, secondaryLink: { label: "Explore stories", url: "/explore" } },
      { blockType: "schoolsPartners", heading: "Partnership Opportunities", description: "There are several ways organizations can collaborate with TerraLearn.", benefits: [
        { title: "Schools & Educators", text: "Integrate our visual stories and upcoming courses into your curriculum. We provide content that aligns with both local realities and global themes." },
        { title: "NGOs & Foundations", text: "Partner with us to co-create content, fund specific educational initiatives, or distribute TerraLearn's resources to underserved communities." },
      ], link: { label: "Contact our partnerships team", url: "/contact" } },
      { blockType: "ctaBanner", heading: "Ready to collaborate?", text: "Whether you want to use our content, help us create new stories, or support our mission, we'd love to hear from you.", link: { label: "Contact us", url: "/contact" } },
    ],
  },
  {
    title: "Get Involved",
    slug: "get-involved",
    metaTitle: "Get Involved with TerraLearn",
    metaDescription: "Join TerraLearn in making education engaging and accessible.",
    sections: [
      { blockType: "hero", heading: "Be part of the story.", subheading: "TerraLearn is growing. Whether you are a young learner, an educator, a parent, or an organization, there is a place for you in our community.", primaryLink: { label: "Explore stories", url: "/explore" }, secondaryLink: { label: "Join the waitlist", url: "/courses" } },
      { blockType: "richText", content: richText([
        { type: "heading", text: "How you can participate" },
        { type: "paragraph", text: "Find the path that fits you best. Young people can explore our growing library and join the waitlist for upcoming educational programs." },
        { type: "heading", tag: "h3", text: "Educators & Schools" },
        { type: "paragraph", text: "Looking for engaging, culturally relevant materials for your students? Partner with us to bring TerraLearn into your classrooms." },
        { type: "heading", tag: "h3", text: "Parents & Supporters" },
        { type: "paragraph", text: "Join our community newsletter to stay updated on what we are building." },
        { type: "heading", tag: "h3", text: "Organizations & Donors" },
        { type: "paragraph", text: "Help us scale our impact. We are looking for partners and funders who share our vision for education in Africa." },
      ]) },
      { blockType: "comingSoon", heading: "Learning is coming.", description: "Join the waitlist to hear when TerraLearn's future programs become available.", showWaitlist: true },
      { blockType: "newsletterCta", heading: "Stay connected.", description: "Get updates about new stories, future programs and opportunities to get involved.", buttonLabel: "Subscribe" },
    ],
  },
  {
    title: "Contact",
    slug: "contact",
    metaTitle: "Contact TerraLearn",
    metaDescription: "Get in touch with TerraLearn.",
    sections: [
      { blockType: "hero", heading: "Let's collaborate.", subheading: "Are you a school administrator, potential partner, or NGO? We'd love to hear from you. Fill out the form, and a member of our team will get back to you shortly.", primaryLink: { label: "Send an inquiry", url: "#contact-form" }, secondaryLink: { label: "Explore stories", url: "/explore" } },
      { blockType: "contactForm", heading: "Connect With Us", description: "Follow us on social media to stay updated with our latest stories, programs, and environmental education initiatives. For a direct response, use the secure inquiry form below.", buttonLabel: "Send inquiry", successMessage: "Thank you for reaching out. A member of the TerraLearn team will get back to you shortly." },
    ],
  },
  {
    title: "Privacy Policy",
    slug: "privacy",
    metaTitle: "Privacy Policy",
    metaDescription: "Privacy Policy for TerraLearn.",
    sections: [{ blockType: "richText", content: richText([
      { type: "heading", text: "Privacy Policy" },
      { type: "paragraph", text: "Last updated: October 2026." },
      { type: "heading", tag: "h3", text: "1. Introduction" },
      { type: "paragraph", text: "Welcome to TerraLearn. We respect your privacy and are committed to protecting your personal data. This privacy policy explains how we look after your personal data when you visit our website and tells you about your privacy rights." },
      { type: "heading", tag: "h3", text: "2. The Data We Collect About You" },
      { type: "paragraph", text: "We may collect, use, store and transfer identity data such as names or similar identifiers; contact data such as email addresses and telephone numbers; technical data such as IP address, browser type and device information; and usage data about how you use our website and services. Public visitors do not create user accounts." },
      { type: "heading", tag: "h3", text: "3. How We Use Your Personal Data" },
      { type: "paragraph", text: "We use personal data where necessary to perform a contract, pursue legitimate interests that do not override your rights, or comply with a legal obligation." },
      { type: "heading", tag: "h3", text: "4. Data Security" },
      { type: "paragraph", text: "We have put in place appropriate security measures to prevent personal data from being accidentally lost, used or accessed in an unauthorised way, altered or disclosed." },
      { type: "heading", tag: "h3", text: "5. Contact Us" },
      { type: "paragraph", text: "For questions about this policy or our privacy practices, please use the TerraLearn contact form." },
    ]) }],
  },
  {
    title: "Terms of Service",
    slug: "terms",
    metaTitle: "Terms of Service",
    metaDescription: "Terms of Service for TerraLearn.",
    sections: [{ blockType: "richText", content: richText([
      { type: "heading", text: "Terms of Service" },
      { type: "paragraph", text: "Last updated: October 2026." },
      { type: "heading", tag: "h3", text: "1. Agreement to Terms" },
      { type: "paragraph", text: "By accessing the TerraLearn website, you agree to be bound by these terms of service, all applicable laws and regulations, and agree that you are responsible for compliance with applicable local laws." },
      { type: "heading", tag: "h3", text: "2. Use License" },
      { type: "paragraph", text: "Permission is granted to temporarily download one copy of materials on TerraLearn's website for personal, non-commercial transitory viewing only. This is a grant of a license, not a transfer of title. You may not modify or copy materials, use them for commercial purposes or public display, decompile software, remove copyright notices, or transfer or mirror materials on another server." },
      { type: "heading", tag: "h3", text: "3. Disclaimer" },
      { type: "paragraph", text: "Materials on TerraLearn's website are provided on an 'as is' basis. TerraLearn makes no warranties, expressed or implied, and disclaims other warranties including implied warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement." },
      { type: "heading", tag: "h3", text: "4. Limitations" },
      { type: "paragraph", text: "TerraLearn or its suppliers are not liable for damages, including loss of data or profit or business interruption, arising from the use or inability to use website materials, even if advised of the possibility of such damage." },
      { type: "heading", tag: "h3", text: "5. Revisions and Errata" },
      { type: "paragraph", text: "Materials may include technical, typographical, or photographic errors. TerraLearn does not warrant that materials are accurate, complete, or current and may update website materials at any time." },
      { type: "heading", tag: "h3", text: "6. Governing Law" },
      { type: "paragraph", text: "These terms and conditions are governed by and construed in accordance with the laws applicable in the jurisdiction where TerraLearn operates." },
    ]) }],
  },
  {
    title: "Page section visual QA",
    slug: "kitchen-sink",
    metaTitle: "Page section QA",
    metaDescription: "Unpublished visual QA document for approved page sections.",
    sections: [
      { blockType: "hero", heading: "A preview of TerraLearn page sections.", subheading: "This private draft is a visual QA reference for all approved page sections.", primaryLink: { label: "Explore", url: "/explore" }, secondaryLink: { label: "Contact", url: "/contact" } },
      { blockType: "richText", content: richText([{ type: "heading", text: "Editorial copy" }, { type: "paragraph", text: "Rich text supports controlled headings, emphasis, lists, quotes and safe links." }]) },
      { blockType: "textMedia", heading: "Text and media", content: richText([{ type: "paragraph", text: "An optional image can sit beside accessible editorial copy." }]), imageSide: "right" },
      { blockType: "videoRow", title: "Selected stories", source: "selected", maxItems: 4 },
      { blockType: "announcements", maxItems: 3 },
      { blockType: "programs", programType: "events", selection: "upcoming", maxItems: 3 },
      { blockType: "faq", selection: "placement", placement: ["general"], maxItems: 5 },
      { blockType: "testimonials", selection: "all", maxItems: 3 },
      { blockType: "logoStrip", showAll: true },
      { blockType: "schoolsPartners", heading: "Schools and partners", description: "A section for working with communities.", benefits: [{ title: "Accessible stories", text: "Age-aware, contextual educational material." }], link: { label: "Learn more", url: "/partners" } },
      { blockType: "newsletterCta", heading: "Stay connected", description: "Receive occasional TerraLearn updates.", buttonLabel: "Subscribe" },
      { blockType: "contactForm", heading: "Contact our team", description: "Use the fixed inquiry form.", buttonLabel: "Send inquiry", successMessage: "Thank you for contacting TerraLearn." },
      { blockType: "comingSoon", heading: "Coming soon", description: "Future programs are in development.", showWaitlist: true },
      { blockType: "ctaBanner", heading: "Take the next step", text: "Discover TerraLearn stories.", link: { label: "Explore", url: "/explore" } },
    ],
  },
];

async function main() {
  const { default: config } = await import("@/payload.config");
  const payload = await getPayload({ config });
  for (const page of pages) {
    const existing = await payload.find({ collection: "pages", where: { slug: { equals: page.slug } }, limit: 1, depth: 0, overrideAccess: true });
    if (existing.docs[0]) continue;
    await payload.create({
      collection: "pages",
      data: {
        title: page.title,
        slug: page.slug,
        sections: page.sections,
        seo: { metaTitle: page.metaTitle, metaDescription: page.metaDescription },
        _status: "draft",
      },
      draft: true,
      overrideAccess: true,
      context: { skipAudit: true, skipRevalidate: true },
    });
  }

  await payload.destroy();
  console.info(`Seeded ${pages.length - 1} informational page drafts and one unpublished kitchen-sink draft. Home remains on its current fallback until an editor fills it.`);
}

void main().catch((error: unknown) => {
  if (typeof error === "object" && error !== null && "cause" in error) {
    console.error("Could not seed Payload pages.", Reflect.get(error, "cause"));
  } else {
    console.error("Could not seed Payload pages.", error);
  }
  process.exitCode = 1;
});

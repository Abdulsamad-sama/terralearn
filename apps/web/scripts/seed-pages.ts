import dns from "node:dns";
import net from "node:net";
dns.setDefaultResultOrder("ipv4first");
if (typeof net.setDefaultAutoSelectFamily === "function") {
  net.setDefaultAutoSelectFamily(false);
}

import { getPayload } from "payload";
import { config as loadDotEnv } from "dotenv";
import type { Home, Page } from "@/payload-types";

loadDotEnv({ path: ".env", quiet: true });
loadDotEnv({ path: ".env.local", override: true, quiet: true });

type RichTextBlock =
  | { type: "heading"; text: string; tag?: "h2" | "h3" | "h4" }
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] }
  | { type: "link"; text: string; url: string };

function richText(blocks: RichTextBlock[]) {
  return {
    root: {
      type: "root",
      direction: null,
      format: "" as const,
      indent: 0,
      version: 1,
      children: blocks.map((block) => {
        if (block.type === "list") {
          return {
            type: "list",
            listType: "bullet",
            tag: "ul",
            direction: null,
            format: "",
            indent: 0,
            version: 1,
            children: block.items.map((text, index) => ({
              type: "listitem",
              value: index + 1,
              direction: null,
              format: "",
              indent: 0,
              version: 1,
              children: [{ type: "text", text, detail: 0, format: 0, mode: "normal", style: "", version: 1 }],
            })),
          };
        }
        if (block.type === "link") {
          return {
            type: "paragraph",
            direction: null,
            format: "",
            indent: 0,
            version: 1,
            children: [{
              type: "link",
              fields: { url: block.url, newTab: block.url.startsWith("https://") },
              direction: null,
              format: "",
              indent: 0,
              version: 1,
              children: [{ type: "text", text: block.text, detail: 0, format: 0, mode: "normal", style: "", version: 1 }],
            }],
          };
        }
        return block.type === "heading"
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
            };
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

const homeSections: NonNullable<Home["sections"]> = [
  {
    blockType: "hero",
    eyebrow: "Environmental education · Storytelling · Africa",
    heading: "Big ideas. Told through stories.",
    subheading: "TerraLearn makes environmental and developmental education engaging, accessible and relevant to young people through powerful stories and media.",
    primaryLink: { label: "Explore stories", url: "/explore" },
    secondaryLink: { label: "Courses coming soon", url: "/courses" },
  },
  {
    blockType: "richText",
    content: richText([
      { type: "heading", text: "Featured Stories" },
      { type: "paragraph", text: "Our featured content is the perfect beginning to our growing library of environmental and developmental stories." },
      { type: "heading", text: "Explore." },
      { type: "paragraph", text: "Discover short, visual stories designed to make important ideas easier to understand." },
      { type: "paragraph", text: "Featured story" },
      { type: "heading", tag: "h3", text: "Welcome to TerraLearn" },
      { type: "paragraph", text: "Start with our introduction and discover what TerraLearn is building." },
      { type: "link", text: "Watch introduction", url: "/explore" },
      { type: "paragraph", text: "ENVIRONMENT · Story · 5–17" },
      { type: "heading", tag: "h3", text: "The world around us" },
      { type: "paragraph", text: "Content category placeholder for the first published stories." },
      { type: "paragraph", text: "DEVELOPMENT · Story · 5–17" },
      { type: "heading", tag: "h3", text: "People & progress" },
      { type: "paragraph", text: "A future category for development-focused storytelling." },
      { type: "paragraph", text: "COMING SOON · New stories weekly" },
      { type: "heading", tag: "h3", text: "More stories are coming" },
      { type: "paragraph", text: "The library grows as TerraLearn publishes new work." },
    ]),
  },
  {
    blockType: "comingSoon",
    heading: "Courses will go live soon.",
    description: "TerraLearn is preparing future programs for young people and partner organizations. Join the waitlist to hear when enrollment opens.",
    showWaitlist: true,
  },
  { blockType: "announcements", maxItems: 3 },
  {
    blockType: "richText",
    content: richText([
      { type: "heading", text: "Announcements." },
      { type: "paragraph", text: "The latest from TerraLearn — events, campaigns, and news." },
      { type: "heading", text: "Why TerraLearn?" },
      { type: "paragraph", text: "We believe environmental and developmental education becomes more meaningful when young people can see themselves, their communities and their future in the story." },
      { type: "heading", tag: "h3", text: "Storytelling" },
      { type: "paragraph", text: "Complex ideas become memorable when they are connected to stories." },
      { type: "heading", tag: "h3", text: "African context" },
      { type: "paragraph", text: "Learning should reflect the places and realities young people know." },
      { type: "heading", tag: "h3", text: "Action" },
      { type: "paragraph", text: "Knowledge should help young people understand and participate in change." },
    ]),
  },
  {
    blockType: "schoolsPartners",
    heading: "Bring TerraLearn into your community.",
    description: "Schools, libraries, NGOs and public institutions can connect with TerraLearn as programs develop.",
    benefits: [
      { title: "Built for young minds. Ready for partners.", text: "TerraLearn is starting in Nigeria with an ambition to grow across Africa." },
    ],
    link: { label: "Start a conversation", url: "/partners" },
  },
  { blockType: "newsletterCta", heading: "Stay connected.", description: "Get updates about new stories, future programs and opportunities to get involved.", buttonLabel: "Subscribe" },
];

const pages: SeedPage[] = [
  {
    title: "About TerraLearn",
    slug: "about",
    metaTitle: "About TerraLearn",
    metaDescription: "Learn about the team behind TerraLearn.",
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
      { blockType: "ctaBanner", heading: "Join us on this journey.", text: "We are just getting started. If you share our vision for engaging, culturally relevant education, there are many ways to get involved.", link: { label: "Partner with us", url: "/partners" } },
      { blockType: "richText", content: richText([{ type: "link", text: "Get Involved", url: "/get-involved" }]) },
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
      { blockType: "hero", heading: "Be part of the story.", subheading: "TerraLearn is growing. Whether you are a young learner, an educator, a parent, or an organization, there is a place for you in our community.", primaryLink: { label: "Explore Stories", url: "/explore" }, secondaryLink: { label: "Join Waitlist", url: "/courses" } },
      { blockType: "richText", content: richText([
        { type: "heading", text: "How you can participate" },
        { type: "paragraph", text: "Find the path that fits you best." },
        { type: "heading", tag: "h3", text: "For Young People" },
        { type: "paragraph", text: "Ready to learn? Explore our growing library of stories and join the waitlist for our upcoming educational programs." },
        { type: "link", text: "Explore Stories", url: "/explore" },
        { type: "link", text: "Join Waitlist", url: "/courses" },
        { type: "heading", tag: "h3", text: "For Educators & Schools" },
        { type: "paragraph", text: "Looking for engaging, culturally relevant materials for your students? Partner with us to bring TerraLearn into your classrooms." },
        { type: "link", text: "Partner with us", url: "/partners" },
        { type: "heading", tag: "h3", text: "For Parents & Supporters" },
        { type: "paragraph", text: "Want to support our mission or follow our progress? Join our community newsletter to stay updated on what we're building." },
        { type: "heading", tag: "h3", text: "For Organizations & Donors" },
        { type: "paragraph", text: "Help us scale our impact. We are looking for partners and funders who share our vision for education in Africa." },
        { type: "link", text: "Contact Us", url: "/contact" },
      ]) },
      { blockType: "newsletterCta", heading: "For Parents & Supporters", description: "Want to support our mission or follow our progress? Join our community newsletter to stay updated on what we're building.", buttonLabel: "Subscribe" },
    ],
  },
  {
    title: "Let's collaborate.",
    slug: "contact",
    metaTitle: "Contact",
    metaDescription: "Get in touch with TerraLearn.",
    sections: [
      {
        blockType: "hero",
        heading: "Let's collaborate.",
        subheading: "Are you a school administrator, potential partner, or NGO? We'd love to hear from you.",
        primaryLink: { label: "Explore stories", url: "/explore" },
        secondaryLink: { label: "Get involved", url: "/get-involved" },
      },
      { blockType: "richText", content: richText([
        { type: "paragraph", text: "Fill out the form below or reach out directly, and a member of our team will get back to you shortly." },
        { type: "heading", tag: "h4", text: "General Inquiries" },
        { type: "link", text: "hello@terralearn.org", url: "mailto:hello@terralearn.org" },
        { type: "heading", tag: "h2", text: "Connect With Us" },
        { type: "paragraph", text: "Follow us on social media to stay updated with our latest stories, programs, and environmental education initiatives." },
        { type: "link", text: "Facebook", url: "https://www.facebook.com/Terralearnhub/" },
        { type: "link", text: "Instagram", url: "https://www.instagram.com/terralearnhub/" },
        { type: "link", text: "TikTok", url: "https://www.tiktok.com/@terralearn__" },
        { type: "link", text: "YouTube", url: "https://www.youtube.com/@terralearnhub" },
        { type: "link", text: "LinkedIn", url: "https://www.linkedin.com/company/terra-learn/" },
      ]) },
    ],
  },
  {
    title: "Privacy Policy",
    slug: "privacy",
    metaTitle: "Privacy Policy | TerraLearn",
    metaDescription: "Privacy Policy for TerraLearn.",
    sections: [
      {
        blockType: "hero",
        heading: "Privacy Policy",
        subheading: "How TerraLearn collects, protects, and respects your personal data.",
        primaryLink: { label: "Explore stories", url: "/explore" },
        secondaryLink: { label: "Contact us", url: "/contact" },
      },
      { blockType: "richText", content: richText([
      { type: "paragraph", text: "Last updated: October 15, 2026" },
      { type: "heading", tag: "h3", text: "1. Introduction" },
      { type: "paragraph", text: "Welcome to TerraLearn. We respect your privacy and are committed to protecting your personal data. This privacy policy will inform you as to how we look after your personal data when you visit our website and tell you about your privacy rights." },
      { type: "heading", tag: "h3", text: "2. The Data We Collect About You" },
      { type: "paragraph", text: "We may collect, use, store and transfer different kinds of personal data about you which we have grouped together as follows:" },
      { type: "list", items: [
        "Identity Data includes first name, last name, username or similar identifier.",
        "Contact Data includes email address and telephone numbers.",
        "Technical Data includes internet protocol (IP) address, browser type and device information (public visitors do not create user accounts).",
        "Usage Data includes information about how you use our website, products and services.",
      ] },
      { type: "heading", tag: "h3", text: "3. How We Use Your Personal Data" },
      { type: "paragraph", text: "We will only use your personal data when the law allows us to. Most commonly, we will use your personal data in the following circumstances:" },
      { type: "list", items: [
        "Where we need to perform the contract we are about to enter into or have entered into with you.",
        "Where it is necessary for our legitimate interests (or those of a third party) and your interests and fundamental rights do not override those interests.",
        "Where we need to comply with a legal obligation.",
      ] },
      { type: "heading", tag: "h3", text: "4. Data Security" },
      { type: "paragraph", text: "We have put in place appropriate security measures to prevent your personal data from being accidentally lost, used or accessed in an unauthorised way, altered or disclosed." },
      { type: "heading", tag: "h3", text: "5. Contact Us" },
      { type: "paragraph", text: "If you have any questions about this privacy policy or our privacy practices, please contact us at:" },
      { type: "paragraph", text: "hello@apply.terralearn.org" },
    ]) }],
  },
  {
    title: "Terms of Service",
    slug: "terms",
    metaTitle: "Terms of Service | TerraLearn",
    metaDescription: "Terms of Service for TerraLearn.",
    sections: [
      {
        blockType: "hero",
        heading: "Terms of Service",
        subheading: "The rules, guidelines, and terms governing your use of TerraLearn.",
        primaryLink: { label: "Contact us", url: "/contact" },
        secondaryLink: { label: "Explore stories", url: "/explore" },
      },
      { blockType: "richText", content: richText([
      { type: "paragraph", text: "Last updated: October 15, 2026" },
      { type: "heading", tag: "h3", text: "1. Agreement to Terms" },
      { type: "paragraph", text: "By accessing our website at terralearn.org, you are agreeing to be bound by these terms of service, all applicable laws and regulations, and agree that you are responsible for compliance with any applicable local laws." },
      { type: "heading", tag: "h3", text: "2. Use License" },
      { type: "paragraph", text: "Permission is granted to temporarily download one copy of the materials (information or software) on TerraLearn's website for personal, non-commercial transitory viewing only. This is the grant of a license, not a transfer of title, and under this license you may not:" },
      { type: "list", items: [
        "Modify or copy the materials;",
        "Use the materials for any commercial purpose, or for any public display (commercial or non-commercial);",
        "Attempt to decompile or reverse engineer any software contained on TerraLearn's website;",
        "Remove any copyright or other proprietary notations from the materials; or",
        "Transfer the materials to another person or \"mirror\" the materials on any other server.",
      ] },
      { type: "heading", tag: "h3", text: "3. Disclaimer" },
      { type: "paragraph", text: "The materials on TerraLearn's website are provided on an 'as is' basis. TerraLearn makes no warranties, expressed or implied, and hereby disclaims and negates all other warranties including, without limitation, implied warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement of intellectual property or other violation of rights." },
      { type: "heading", tag: "h3", text: "4. Limitations" },
      { type: "paragraph", text: "In no event shall TerraLearn or its suppliers be liable for any damages (including, without limitation, damages for loss of data or profit, or due to business interruption) arising out of the use or inability to use the materials on TerraLearn's website, even if TerraLearn or a TerraLearn authorized representative has been notified orally or in writing of the possibility of such damage." },
      { type: "heading", tag: "h3", text: "5. Revisions and Errata" },
      { type: "paragraph", text: "The materials appearing on TerraLearn's website could include technical, typographical, or photographic errors. TerraLearn does not warrant that any of the materials on its website are accurate, complete or current. TerraLearn may make changes to the materials contained on its website at any time without notice." },
      { type: "heading", tag: "h3", text: "6. Governing Law" },
      { type: "paragraph", text: "These terms and conditions are governed by and construed in accordance with the laws of your jurisdiction and you irrevocably submit to the exclusive jurisdiction of the courts in that State or location." },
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
  const dryRun = process.argv.includes("--dry-run");
  const onlyArgument = process.argv.find((argument) => argument.startsWith("--only="));
  const onlySlugs = onlyArgument?.slice("--only=".length).split(",").filter(Boolean);
  const selectedPages = onlySlugs
    ? pages.filter((page) => onlySlugs.includes(page.slug))
    : pages;
  if (onlySlugs && selectedPages.length !== new Set(onlySlugs).size) {
    throw new Error("--only contains an unknown or duplicate page slug.");
  }
  const { default: config } = await import("@/payload.config");
  const payload = await getPayload({ config, disableOnInit: dryRun, key: dryRun ? "page-seed-dry-run" : "page-seed" });
  try {
    let createdPages = 0;
    let existingPages = 0;
    for (const page of selectedPages) {
      const existing = await payload.find({ collection: "pages", where: { slug: { equals: page.slug } }, limit: 1, depth: 0, overrideAccess: true });
      if (existing.docs[0]) {
        existingPages += 1;
        if (existing.docs[0]._status !== "published" && !dryRun) {
          await payload.update({
            collection: "pages",
            id: existing.docs[0].id,
            data: {
              title: page.title,
              sections: page.sections,
              seo: { metaTitle: page.metaTitle, metaDescription: page.metaDescription },
              _status: "published",
            },
            draft: false,
            overrideAccess: true,
            context: { skipAudit: true, skipRevalidate: true },
          });
          console.info(`Published draft page: /${page.slug}`);
        } else {
          console.info(`${dryRun ? "Would skip existing" : "Skipped existing"} page: /${page.slug}`);
        }
        continue;
      }
      if (dryRun) {
        console.info(`Would create published page: /${page.slug}`);
        createdPages += 1;
        continue;
      }
      await payload.create({
        collection: "pages",
        data: {
          title: page.title,
          slug: page.slug,
          sections: page.sections,
          seo: { metaTitle: page.metaTitle, metaDescription: page.metaDescription },
          _status: "published",
        },
        draft: false,
        overrideAccess: true,
        context: { skipAudit: true, skipRevalidate: true },
      });
      createdPages += 1;
      console.info(`Created published page: /${page.slug}`);
    }

    if (!onlySlugs) {
      const home = await payload.findGlobal({ slug: "home", depth: 0, overrideAccess: true });
      if (home.sections?.length) {
        console.info(`${dryRun ? "Would skip existing" : "Skipped existing"} Home content.`);
      } else if (dryRun) {
        console.info("Would create a published Home global for local verification.");
      } else {
        await payload.updateGlobal({
          slug: "home",
          data: { sections: homeSections },
          draft: false,
          overrideAccess: true,
          context: { skipAudit: true, skipRevalidate: true },
        });
        console.info("Created published Home global for local verification.");
      }

      const settings = await payload.findGlobal({ slug: "siteSettings", depth: 0, overrideAccess: true });
      const settingsUpdates: Record<string, unknown> = {};
      if (!settings.footerText) {
        settingsUpdates.footerText = "Environmental and developmental education through storytelling.";
      }
      if (!settings.socialLinks?.length) {
        settingsUpdates.socialLinks = [
          { label: "Facebook", url: "https://www.facebook.com/Terralearnhub/" },
          { label: "Instagram", url: "https://www.instagram.com/terralearnhub/" },
          { label: "TikTok", url: "https://www.tiktok.com/@terralearn__" },
          { label: "YouTube", url: "https://www.youtube.com/@terralearnhub" },
          { label: "LinkedIn", url: "https://www.linkedin.com/company/terra-learn/" },
        ];
      }
      if (Object.keys(settingsUpdates).length > 0) {
        if (!dryRun) {
          await payload.updateGlobal({
            slug: "siteSettings",
            data: settingsUpdates,
            overrideAccess: true,
            context: { skipAudit: true, skipRevalidate: true },
          });
        }
        console.info(`${dryRun ? "Would seed" : "Seeded"} siteSettings default footerText and socialLinks.`);
      }

      const nav = await payload.findGlobal({ slug: "navigation", depth: 0, overrideAccess: true });
      const navUpdates: Record<string, unknown> = {};
      if (!nav.headerItems?.length) {
        navUpdates.headerItems = [
          { label: "Explore", url: "/explore" },
          { label: "About", url: "/about" },
          { label: "Impact", url: "/impact" },
          { label: "Schools & Partners", url: "/partners" },
          { label: "Courses", url: "/courses" },
        ];
      }
      if (!nav.cta?.label) {
        navUpdates.cta = {
          label: "Get involved",
          url: "/get-involved",
        };
      }
      if (!nav.footerLinks?.length) {
        navUpdates.footerLinks = [
          { label: "Explore", url: "/explore" },
          { label: "About", url: "/about" },
          { label: "Impact", url: "/impact" },
          { label: "Schools & Partners", url: "/partners" },
          { label: "Courses", url: "/courses" },
          { label: "Get involved", url: "/get-involved" },
          { label: "Contact", url: "/contact" },
          { label: "Privacy Policy", url: "/privacy" },
          { label: "Terms of Service", url: "/terms" },
        ];
      }
      if (Object.keys(navUpdates).length > 0) {
        if (!dryRun) {
          await payload.updateGlobal({
            slug: "navigation",
            data: navUpdates,
            overrideAccess: true,
            context: { skipAudit: true, skipRevalidate: true },
          });
        }
        console.info(`${dryRun ? "Would seed" : "Seeded"} navigation global.`);
      }
    }

    console.info(`${dryRun ? "Dry run complete" : "Seed complete"}: ${createdPages} published pages ${dryRun ? "would be created" : "created"}; ${existingPages} existing pages left untouched.`);
  } finally {
    await payload.destroy();
  }
}

void main()
  .then(() => {
    process.exit(0);
  })
  .catch((error: unknown) => {
    if (error && typeof error === "object") {
      console.error("Could not seed Payload pages.", error);
      if ("data" in error) console.error("Error data:", JSON.stringify((error as any).data, null, 2));
      if ("errors" in error) console.error("Errors:", JSON.stringify((error as any).errors, null, 2));
    } else {
      console.error("Could not seed Payload pages.", error);
    }
    process.exit(1);
  });

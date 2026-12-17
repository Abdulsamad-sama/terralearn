import {
  BoldFeature,
  BlockquoteFeature,
  HeadingFeature,
  ItalicFeature,
  LinkFeature,
  OrderedListFeature,
  TextStateFeature,
  UnderlineFeature,
  UnorderedListFeature,
  lexicalEditor,
} from "@payloadcms/richtext-lexical";
import type { Block, Field } from "payload";
import { backgroundField } from "@/components/payload/blocks/background-fields";
import { layoutField } from "@/components/payload/blocks/layout-fields";
import { inlineRichTextEditor, sharedTextStateConfig } from "@/components/payload/blocks/inline-lexical";
import { safePageLink } from "@/components/payload/blocks/validation";

function blockThumbnail(slug: string, label: string) {
  return { url: `/admin/blocks/${slug}.svg`, alt: `${label} section preview` };
}

function dividerField(): Field {
  return {
    name: "divider",
    label: "Wave divider",
    type: "group",
    admin: {
      description: "Optional fixed-shape wave divider at the top or bottom of this section.",
    },
    fields: [
      {
        name: "position",
        label: "Show wave divider",
        type: "select",
        defaultValue: "none",
        options: [
          { label: "None", value: "none" },
          { label: "Bottom wave", value: "bottom" },
          { label: "Top wave", value: "top" },
        ],
      },
      {
        name: "colour",
        label: "Wave colour",
        type: "select",
        defaultValue: "auto",
        admin: {
          condition: (_data, siblingData) =>
            siblingData?.position === "bottom" || siblingData?.position === "top",
        },
        options: [
          { label: "Auto (match neighbouring section)", value: "auto" },
          { label: "Sky (#e7f5f6)", value: "sky" },
          { label: "Paper (#fffdf7)", value: "paper" },
          { label: "Teal (#087d78)", value: "teal" },
          { label: "Yellow (#f6c94c)", value: "yellow" },
          { label: "Mint (#cce7d2)", value: "mint" },
          { label: "Ink (#15353b)", value: "ink" },
        ],
      },
      {
        name: "flip",
        label: "Flip wave vertically",
        type: "checkbox",
        defaultValue: false,
        admin: {
          condition: (_data, siblingData) =>
            siblingData?.position === "bottom" || siblingData?.position === "top",
        },
      },
    ],
  };
}

function sectionBlock(
  slug: string,
  label: string,
  description: string,
  fields: Field[],
): Block {
  return {
    slug,
    labels: { singular: label, plural: label },
    admin: {
      images: { thumbnail: blockThumbnail(slug, label) },
      group: "Page sections",
    },
    fields: [
      {
        name: "sectionGuidance",
        type: "ui",
        admin: {
          components: {
            Field: {
              path: "@/components/payload/blocks/section-guidance#SectionGuidance",
              clientProps: { description },
            },
          },
        },
      },
      ...fields,
      dividerField(),
      backgroundField(),
    ],
  };
}

export const pageRichTextEditor = lexicalEditor({
  features: [
    HeadingFeature({ enabledHeadingSizes: ["h2", "h3", "h4"] }),
    BoldFeature(),
    ItalicFeature(),
    UnderlineFeature(),
    TextStateFeature({ state: sharedTextStateConfig }),
    OrderedListFeature(),
    UnorderedListFeature(),
    BlockquoteFeature(),
    LinkFeature({
      disableAutoLinks: true,
      fields: ({ defaultFields }) => defaultFields.map((field) =>
        field.name === "url" && field.type === "text"
          ? { ...field, validate: safePageLink }
          : field,
      ),
    }),
  ],
});

export const linkFields: Field[] = [
  { name: "label", type: "text", required: true, maxLength: 60, admin: { placeholder: "e.g. Explore stories" } },
  { name: "url", type: "text", required: true, maxLength: 2048, validate: safePageLink, admin: { placeholder: "e.g. /explore or https://example.org" } },
];

export const optionalLinkFields: Field[] = [
  { name: "label", type: "text", maxLength: 60, admin: { placeholder: "e.g. Explore all stories" } },
  { name: "url", type: "text", maxLength: 2048, validate: safePageLink, admin: { placeholder: "e.g. /explore or https://example.org" } },
];

export const carouselFields: Field[] = [
  {
    name: "displayMode",
    label: "Display mode",
    type: "select",
    defaultValue: "grid",
    options: [
      { label: "Grid / Row", value: "grid" },
      { label: "Carousel", value: "carousel" },
    ],
  },
  {
    type: "collapsible",
    label: "Carousel settings",
    admin: {
      initCollapsed: true,
      condition: (_, siblingData) => siblingData?.displayMode === "carousel",
    },
    fields: [
      {
        type: "row",
        fields: [
          {
            name: "showDots",
            label: "Show pagination dots",
            type: "checkbox",
            defaultValue: true,
          },
          {
            name: "showArrows",
            label: "Show navigation arrows",
            type: "checkbox",
            defaultValue: true,
          },
          {
            name: "loop",
            label: "Loop infinitely",
            type: "checkbox",
            defaultValue: false,
          },
        ],
      },
      {
        type: "row",
        fields: [
          {
            name: "autoplay",
            label: "Automatic rotation",
            type: "checkbox",
            defaultValue: false,
          },
          {
            name: "autoplayInterval",
            label: "Rotation interval (seconds)",
            type: "select",
            defaultValue: "5",
            options: [
              { label: "3 seconds", value: "3" },
              { label: "5 seconds", value: "5" },
              { label: "7 seconds", value: "7" },
              { label: "10 seconds", value: "10" },
            ],
            admin: {
              condition: (_, siblingData) => Boolean(siblingData?.autoplay),
            },
          },
        ],
      },
    ],
  },
];

export const mediaImage: Field = {
  name: "image",
  type: "upload",
  relationTo: "media",
  admin: { description: "Choose an image whose Media record includes descriptive alt text." },
};

export const PageSectionBlocks: Block[] = [
  sectionBlock("hero", "Hero", "Lead with the page's main message and calls to action.", [
    { name: "eyebrow", type: "text", maxLength: 80, admin: { placeholder: "e.g. Environmental education through stories" } },
    { name: "headingRich", label: "Heading", type: "richText", editor: inlineRichTextEditor },
    { name: "heading", type: "text", required: true, maxLength: 120, admin: { hidden: true } },
    { name: "subheadingRich", label: "Subheading", type: "richText", editor: inlineRichTextEditor },
    { name: "subheading", type: "textarea", required: true, maxLength: 400, admin: { hidden: true } },
    { name: "noteRich", label: "Hero note", type: "richText", editor: inlineRichTextEditor },
    { name: "note", type: "text", maxLength: 140, admin: { hidden: true } },
    { name: "primaryLink", type: "group", fields: linkFields },
    { name: "secondaryLink", type: "group", fields: linkFields },
    mediaImage,
    layoutField({ direction: true, mediaSide: true, textAlign: true, width: true, spacing: true, padding: true }),
  ]),
  sectionBlock("richText", "Rich text", "Add formatted editorial copy with safe headings and links.", [
    { name: "content", type: "richText", required: true, editor: pageRichTextEditor },
    layoutField({ textAlign: true, width: true, padding: true }),
  ]),
  sectionBlock("textMedia", "Text and media", "Pair a heading and story with an image.", [
    { name: "heading", type: "text", required: true, maxLength: 120, admin: { placeholder: "A clear section heading" } },
    { name: "content", type: "richText", required: true, editor: pageRichTextEditor },
    mediaImage,
    { name: "imageSide", type: "select", required: true, defaultValue: "right", options: [
      { label: "Left", value: "left" }, { label: "Right", value: "right" },
    ] },
    layoutField({ direction: true, textAlign: true, width: true, spacing: true, padding: true }),
  ]),
  sectionBlock("featuredVideo", "Featured video", "Feature one published YouTube video.", [
    { name: "video", type: "relationship", relationTo: "videos", required: true, filterOptions: { _status: { equals: "published" } } },
    layoutField({ textAlign: true, width: true, spacing: true, padding: true }),
  ]),
  sectionBlock("videoRow", "Video row", "Show videos from a category or a hand-picked selection.", [
    { name: "title", type: "text", required: true, maxLength: 120, admin: { placeholder: "e.g. Stories from our community" } },
    { name: "description", type: "textarea", maxLength: 400, admin: { placeholder: "Optional supporting text for this section.", rows: 2 } },
    { name: "cta", label: "Optional call to action", type: "group", admin: { hideGutter: true }, fields: optionalLinkFields },
    { name: "source", type: "select", required: true, defaultValue: "category", options: [
      { label: "Category", value: "category" }, { label: "Hand-picked videos", value: "selected" },
    ] },
    { name: "category", type: "relationship", relationTo: "categories", admin: { condition: (_, siblingData) => siblingData?.source === "category" } },
    { name: "videos", type: "relationship", relationTo: "videos", hasMany: true, admin: { condition: (_, siblingData) => siblingData?.source === "selected" } },
    { name: "maxItems", type: "number", required: true, min: 1, max: 12, defaultValue: 4 },
    ...carouselFields,
    layoutField({ headerLayout: true, textAlign: true, width: true, spacing: true, columns: true, padding: true }),
  ]),
  sectionBlock("announcements", "Announcements", "Automatically show active published announcements.", [
    { name: "maxItems", type: "number", required: true, min: 1, max: 6, defaultValue: 3 },
    layoutField({ textAlign: true, width: true, spacing: true, columns: true, padding: true }),
  ]),
  sectionBlock("programs", "Events and campaigns", "Place upcoming events, campaigns, or announcements on any page.", [
    { name: "title", type: "text", maxLength: 120, admin: { placeholder: "Optional section heading" } },
    { name: "programType", type: "select", required: true, options: [
      { label: "Events", value: "events" }, { label: "Campaigns", value: "campaigns" },
      { label: "Announcements", value: "announcements" }, { label: "Courses", value: "courses" },
    ] },
    { name: "selection", type: "select", required: true, defaultValue: "upcoming", options: [
      { label: "Upcoming and active", value: "upcoming" }, { label: "Hand-picked", value: "selected" },
    ] },
    { name: "items", type: "relationship", relationTo: ["events", "campaigns", "announcements", "courses"], hasMany: true, admin: { condition: (_, siblingData) => siblingData?.selection === "selected" } },
    { name: "maxItems", type: "number", required: true, min: 1, max: 12, defaultValue: 3 },
    layoutField({ headerLayout: true, textAlign: true, width: true, spacing: true, columns: true, padding: true }),
  ]),
  sectionBlock("faq", "FAQ", "Show selected questions or FAQs for a placement.", [
    { name: "selection", type: "select", required: true, defaultValue: "placement", options: [
      { label: "By placement", value: "placement" }, { label: "Hand-picked", value: "selected" },
    ] },
    { name: "placement", type: "select", hasMany: true, options: [
      { label: "General", value: "general" }, { label: "Courses", value: "courses" },
      { label: "Schools & Partners", value: "schools-partners" }, { label: "Get involved", value: "get-involved" },
    ], admin: { condition: (_, siblingData) => siblingData?.selection === "placement" } },
    { name: "items", type: "relationship", relationTo: "faq", hasMany: true, admin: { condition: (_, siblingData) => siblingData?.selection === "selected" } },
    { name: "maxItems", type: "number", required: true, min: 1, max: 20, defaultValue: 8 },
    layoutField({ textAlign: true, width: true, padding: true }),
  ]),
  sectionBlock("testimonials", "Testimonials", "Show consent-confirmed published testimonials.", [
    { name: "title", type: "text", maxLength: 120 },
    { name: "selection", type: "select", required: true, defaultValue: "all", options: [
      { label: "All published", value: "all" }, { label: "Hand-picked", value: "selected" },
    ] },
    { name: "items", type: "relationship", relationTo: "testimonials", hasMany: true, admin: { condition: (_, siblingData) => siblingData?.selection === "selected" } },
    { name: "maxItems", type: "number", required: true, min: 1, max: 12, defaultValue: 3 },
    layoutField({ headerLayout: true, textAlign: true, width: true, spacing: true, columns: true, padding: true }),
  ]),
  sectionBlock("logoStrip", "Partner logos", "Show published partner logos.", [
    { name: "title", type: "text", maxLength: 120 },
    { name: "logos", type: "relationship", relationTo: "logos", hasMany: true },
    { name: "showAll", type: "checkbox", defaultValue: true, label: "Show all published logos when no selection is set" },
    ...carouselFields,
    layoutField({ headerLayout: true, textAlign: true, width: true, spacing: true, padding: true }),
  ]),
  sectionBlock("schoolsPartners", "Schools and partners", "Explain the partnership offer and list its benefits.", [
    { name: "heading", type: "text", required: true, maxLength: 120, admin: { placeholder: "Working together for young people" } },
    { name: "description", type: "textarea", required: true, maxLength: 500, admin: { placeholder: "Explain how schools and partners can collaborate.", rows: 3 } },
    { name: "benefits", type: "array", required: true, minRows: 1, maxRows: 6, labels: { singular: "Benefit", plural: "Benefits" }, admin: { initCollapsed: true, components: { RowLabel: "@/components/payload/blocks/benefit-row-label#BenefitRowLabel" } }, fields: [
      { name: "title", type: "text", required: true, maxLength: 80 },
      { name: "text", type: "textarea", required: true, maxLength: 240 },
    ] },
    { name: "link", type: "group", fields: linkFields },
    layoutField({ direction: true, textAlign: true, width: true, spacing: true, padding: true }),
  ]),
  sectionBlock("newsletterCta", "Newsletter call to action", "Use TerraLearn's fixed newsletter form.", [
    { name: "heading", type: "text", required: true, maxLength: 120, admin: { placeholder: "Stay connected" } },
    { name: "description", type: "textarea", required: true, maxLength: 300, admin: { placeholder: "Tell readers what they will receive.", rows: 3 } },
    { name: "buttonLabel", type: "text", required: true, maxLength: 40, admin: { placeholder: "Subscribe" } },
    layoutField({ direction: true, textAlign: true, width: true, spacing: true, padding: true }),
  ]),
  sectionBlock("contactForm", "Contact form", "Use the fixed inquiry form; only presentation copy is editable.", [
    { name: "heading", type: "text", required: true, maxLength: 120, admin: { placeholder: "Contact our team" } },
    { name: "description", type: "textarea", required: true, maxLength: 300, admin: { placeholder: "Let visitors know how to get in touch.", rows: 3 } },
    { name: "buttonLabel", type: "text", required: true, maxLength: 40, admin: { placeholder: "Send inquiry" } },
    { name: "successMessage", type: "textarea", required: true, maxLength: 240, admin: { placeholder: "Thank you for getting in touch." } },
    layoutField({ textAlign: true, width: true, padding: true }),
  ]),
  sectionBlock("comingSoon", "Coming soon", "Explain a future program and optionally show the waitlist.", [
    { name: "heading", type: "text", required: true, maxLength: 120 },
    { name: "description", type: "textarea", required: true, maxLength: 400 },
    { name: "showWaitlist", type: "checkbox", defaultValue: false },
    layoutField({ textAlign: true, width: true, padding: true }),
  ]),
  sectionBlock("ctaBanner", "Call to action banner", "Close a page with one clear next step.", [
    { name: "headingRich", label: "Heading", type: "richText", editor: inlineRichTextEditor },
    { name: "heading", type: "text", required: true, maxLength: 120, admin: { hidden: true } },
    { name: "textRich", label: "Text", type: "richText", editor: inlineRichTextEditor },
    { name: "text", type: "textarea", required: true, maxLength: 300, admin: { hidden: true } },
    { name: "link", type: "group", fields: linkFields },
    layoutField({ textAlign: true, width: true, padding: true }),
  ]),
  sectionBlock("marquee", "Ticker strip", "Highlight short keywords across a coloured band.", [
    { name: "separator", type: "text", defaultValue: "✳", maxLength: 8 },
    {
      name: "items",
      type: "array",
      minRows: 2,
      maxRows: 12,
      fields: [{ name: "text", type: "text", required: true, maxLength: 40 }],
    },
    layoutField({ width: true, padding: true }),
  ]),
  sectionBlock("stepsGrid", "Steps & feature cards", "Show numbered cards (e.g. See it / Try it / Get it).", [
    { name: "eyebrow", type: "text", maxLength: 80 },
    { name: "headingRich", label: "Heading", type: "richText", editor: inlineRichTextEditor },
    { name: "heading", type: "text", required: true, maxLength: 140, admin: { hidden: true } },
    { name: "descriptionRich", label: "Description", type: "richText", editor: inlineRichTextEditor },
    { name: "description", type: "textarea", maxLength: 400, admin: { hidden: true } },
    {
      name: "cards",
      type: "array",
      minRows: 1,
      maxRows: 6,
      fields: [
        { name: "number", type: "text", maxLength: 12, admin: { placeholder: "01" } },
        { name: "titleRich", label: "Title", type: "richText", editor: inlineRichTextEditor },
        { name: "title", type: "text", required: true, maxLength: 100, admin: { hidden: true } },
        { name: "descriptionRich", label: "Description", type: "richText", editor: inlineRichTextEditor },
        { name: "description", type: "textarea", required: true, maxLength: 320, admin: { hidden: true } },
        {
          name: "tone",
          type: "select",
          defaultValue: "sky",
          options: [
            { label: "Sky", value: "sky" },
            { label: "Yellow", value: "yellow" },
            { label: "Green", value: "green" },
            { label: "Coral", value: "coral" },
            { label: "Lilac", value: "lilac" },
          ],
        },
        { name: "link", type: "group", fields: optionalLinkFields },
      ],
    },
    layoutField({ headerLayout: true, columns: true, spacing: true, width: true, padding: true }),
  ]),
  sectionBlock("subjectsList", "Subjects & feature list", "Pair a heading and CTA with a bordered list of items.", [
    { name: "eyebrow", type: "text", maxLength: 80 },
    { name: "headingRich", label: "Heading", type: "richText", editor: inlineRichTextEditor },
    { name: "heading", type: "text", required: true, maxLength: 140, admin: { hidden: true } },
    { name: "descriptionRich", label: "Intro", type: "richText", editor: inlineRichTextEditor },
    { name: "description", type: "textarea", maxLength: 400, admin: { hidden: true } },
    { name: "cta", type: "group", fields: optionalLinkFields },
    {
      name: "items",
      type: "array",
      minRows: 1,
      maxRows: 10,
      fields: [
        { name: "symbol", type: "text", maxLength: 4, defaultValue: "+" },
        {
          name: "tone",
          type: "select",
          defaultValue: "paper",
          options: [
            { label: "Paper", value: "paper" },
            { label: "Yellow", value: "yellow" },
            { label: "Orange", value: "orange" },
            { label: "Mint", value: "mint" },
          ],
        },
        { name: "title", type: "text", required: true, maxLength: 80 },
        { name: "subtitle", type: "text", maxLength: 160 },
        { name: "url", type: "text", maxLength: 2048, validate: safePageLink },
      ],
    },
    layoutField({ direction: true, spacing: true, width: true, padding: true }),
  ]),
  sectionBlock("mascotGrid", "Team & mascot cards", "Showcase characters or team cards with subject badges.", [
    { name: "eyebrow", type: "text", maxLength: 80 },
    { name: "headingRich", label: "Heading", type: "richText", editor: inlineRichTextEditor },
    { name: "heading", type: "text", required: true, maxLength: 140, admin: { hidden: true } },
    { name: "descriptionRich", label: "Description", type: "richText", editor: inlineRichTextEditor },
    { name: "description", type: "textarea", maxLength: 400, admin: { hidden: true } },
    {
      name: "cards",
      type: "array",
      minRows: 1,
      maxRows: 8,
      fields: [
        { name: "nameRich", label: "Name", type: "richText", editor: inlineRichTextEditor },
        { name: "name", type: "text", required: true, maxLength: 60, admin: { hidden: true } },
        { name: "roleRich", label: "Role", type: "richText", editor: inlineRichTextEditor },
        { name: "role", type: "text", required: true, maxLength: 120, admin: { hidden: true } },
        { name: "subject", type: "text", maxLength: 40 },
        { name: "action", type: "text", maxLength: 100 },
        {
          name: "tone",
          type: "select",
          defaultValue: "sky",
          options: [
            { label: "Sky", value: "sky" },
            { label: "Yellow", value: "yellow" },
            { label: "Coral", value: "coral" },
            { label: "Green", value: "green" },
            { label: "Lilac", value: "lilac" },
          ],
        },
        { name: "image", type: "upload", relationTo: "media" },
        {
          name: "mascotAsset",
          type: "select",
          admin: { description: "Optional built-in mascot illustration if no image is uploaded." },
          options: [
            { label: "Damy", value: "/mascots/damy.png" },
            { label: "Ayo", value: "/mascots/ayo.png" },
            { label: "Keny", value: "/mascots/keny.png" },
            { label: "Nini", value: "/mascots/nini.png" },
            { label: "Taiwo", value: "/mascots/taiwo.png" },
          ],
        },
      ],
    },
    layoutField({ headerLayout: true, columns: true, spacing: true, width: true, padding: true }),
  ]),
  sectionBlock("pathwayCards", "Audience pathway cards", "Show role cards (Student/Parent, Teacher, School, NGO).", [
    { name: "eyebrow", type: "text", maxLength: 80 },
    { name: "headingRich", label: "Heading", type: "richText", editor: inlineRichTextEditor },
    { name: "heading", type: "text", required: true, maxLength: 140, admin: { hidden: true } },
    { name: "descriptionRich", label: "Description", type: "richText", editor: inlineRichTextEditor },
    { name: "description", type: "textarea", maxLength: 400, admin: { hidden: true } },
    { name: "footnote", type: "text", maxLength: 240 },
    {
      name: "cards",
      type: "array",
      minRows: 1,
      maxRows: 6,
      fields: [
        { name: "titleRich", label: "Title", type: "richText", editor: inlineRichTextEditor },
        { name: "title", type: "text", required: true, maxLength: 80, admin: { hidden: true } },
        { name: "descriptionRich", label: "Text", type: "richText", editor: inlineRichTextEditor },
        { name: "description", type: "textarea", required: true, maxLength: 200, admin: { hidden: true } },
        { name: "ctaLabel", type: "text", defaultValue: "Find your path", maxLength: 40 },
        { name: "url", type: "text", required: true, maxLength: 2048, validate: safePageLink },
      ],
    },
    layoutField({ headerLayout: true, columns: true, spacing: true, width: true, padding: true }),
  ]),
  sectionBlock("pricingCards", "Pricing comparison cards", "Display free and upcoming/paid tier cards.", [
    { name: "eyebrow", type: "text", maxLength: 80 },
    { name: "headingRich", label: "Heading", type: "richText", editor: inlineRichTextEditor },
    { name: "heading", type: "text", maxLength: 140, admin: { hidden: true } },
    { name: "descriptionRich", label: "Description", type: "richText", editor: inlineRichTextEditor },
    { name: "description", type: "textarea", maxLength: 400, admin: { hidden: true } },
    { name: "footnote", type: "text", maxLength: 240 },
    {
      name: "cards",
      type: "array",
      minRows: 1,
      maxRows: 4,
      fields: [
        { name: "eyebrow", type: "text", maxLength: 60 },
        { name: "titleRich", label: "Plan name", type: "richText", editor: inlineRichTextEditor },
        { name: "title", type: "text", required: true, maxLength: 80, admin: { hidden: true } },
        { name: "descriptionRich", label: "Plan description", type: "richText", editor: inlineRichTextEditor },
        { name: "description", type: "textarea", required: true, maxLength: 260, admin: { hidden: true } },
        { name: "priceLabel", type: "text", required: true, maxLength: 60, admin: { placeholder: "Free or Coming soon" } },
        { name: "priceSubtext", type: "text", maxLength: 80 },
        {
          name: "features",
          type: "array",
          maxRows: 10,
          fields: [{ name: "text", type: "text", required: true, maxLength: 140 }],
        },
        { name: "ctaLabel", type: "text", required: true, maxLength: 50 },
        { name: "ctaUrl", type: "text", required: true, maxLength: 2048, validate: safePageLink },
        {
          name: "tone",
          type: "select",
          defaultValue: "paper",
          options: [
            { label: "Paper", value: "paper" },
            { label: "Sky", value: "sky" },
            { label: "Yellow", value: "yellow" },
          ],
        },
      ],
    },
    layoutField({ headerLayout: true, columns: true, spacing: true, width: true, padding: true }),
  ]),
];

export const PageSectionsField: Field = {
  name: "sections",
  type: "blocks",
  label: "Page sections",
  blocks: PageSectionBlocks,
  maxRows: 40,
  admin: { initCollapsed: true, isSortable: true },
};

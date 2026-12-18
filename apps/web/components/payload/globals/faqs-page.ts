import type { Field, GlobalConfig } from "payload";
import { DEFAULT_FAQS, type FaqGroup, type FaqGroupKey } from "@/components/pages/faqs/faqs-content";
import { editorValueFromStyled, type StyledText } from "@/components/pages/site-wide/styled-text-data";
import { buttonFields, showField } from "@/components/payload/fields/page-fields";
import { styledTextField } from "@/components/payload/fields/styled-text";
import { textStyleField } from "@/components/payload/fields/text-style";

/**
 * FAQs page — what /admin → FAQs page edits (the page at /faqs). Tabs follow
 * the page from top to bottom and every field starts with the approved
 * wording (DEFAULT_FAQS). Answers have a link button as well as the usual
 * bold, italic, colour, font and size toolbar.
 *
 * Not to be confused with /admin → FAQs (the FAQ list): those questions
 * appear in the homepage's FAQ section.
 */

const d = DEFAULT_FAQS;

/** A text box with a toolbar, starting with the designed words. */
function words(name: string, label: string, text: StyledText, required = false, description?: string): Field {
  const field = styledTextField({ name, label, required, description });
  // A function, so the words fill the box when the screen opens instead of
  // becoming a database default (the migration tool can't write
  // apostrophes in those).
  return { ...field, defaultValue: text.length > 0 ? () => editorValueFromStyled(text) : undefined };
}

function questionsField(group: FaqGroup): Field {
  return {
    name: "questions",
    label: "Questions",
    type: "array",
    labels: { singular: "Question", plural: "Questions" },
    maxRows: 20,
    admin: {
      initCollapsed: true,
      description: "Drag the ⠿ handle to reorder. Click a question to open or close it.",
      components: { RowLabel: "@/components/payload/fields/faq-question-row-label#FaqQuestionRowLabel" },
    },
    defaultValue: group.questions.map((item) => ({ question: item.question, answer: editorValueFromStyled(item.answer) })),
    fields: [
      { name: "question", label: "Question", type: "text", required: true, maxLength: 180 },
      styledTextField({
        name: "answer",
        label: "Answer",
        required: true,
        links: true,
        description:
          "Press Enter for a new paragraph. To link words, select them and click the link button (🔗) in the toolbar, e.g. /privacy for the Privacy Policy.",
      }),
    ],
  };
}

function groupTab(key: FaqGroupKey, tabLabel: string): { label: string; description: string; fields: Field[] } {
  const group = d.groups[key];
  return {
    label: tabLabel,
    description: "The group's title, then its questions and answers.",
    fields: [
      {
        name: key,
        type: "group",
        label: false,
        fields: [
          showField("Show this group"),
          { name: "title", label: "Group title", type: "text", maxLength: 40, defaultValue: group.title, admin: { description: "Also used for the topic links under the page title." } },
          textStyleField("Group title style", "titleStyle"),
          questionsField(group),
        ],
      },
    ],
  };
}

export const FaqsPage: GlobalConfig = {
  slug: "faqsPage",
  label: "FAQs page",
  admin: {
    group: "Content Manager",
    description:
      "The FAQs page (/faqs). The tabs follow the page from top to bottom. Click Save and the website updates within a few seconds.",
    components: {
      elements: {
        beforeDocumentControls: ["@/components/admin/cms-guide-help-button#CMSGuideHelpButton"],
      },
    },
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "1. Top of page",
          description: "The page title and the line under it. The topic links are made from the group titles.",
          fields: [
            {
              name: "hero",
              type: "group",
              label: false,
              fields: [
                words("title", "Page title", d.hero.title, true),
                textStyleField("Title style", "titleStyle"),
                words("intro", "Introduction", d.hero.intro),
              ],
            },
          ],
        },
        groupTab("general", "2. General"),
        groupTab("parents", "3. For Parents"),
        groupTab("schools", "4. Schools & Organisations"),
        groupTab("gettingStarted", "5. Getting Started"),
        {
          label: "6. Closing",
          description: "The light blue box at the end: heading, text and button.",
          fields: [
            {
              name: "closer",
              type: "group",
              label: false,
              fields: [
                showField("Show this section"),
                words("heading", "Heading", d.closer.heading, true),
                textStyleField("Heading style", "headingStyle"),
                words("text", "Text", d.closer.text),
                buttonFields("button", "Orange button", { label: d.closer.button.label, href: d.closer.button.url }, true),
              ],
            },
          ],
        },
        {
          label: "Search & sharing",
          fields: [
            {
              name: "seo",
              type: "group",
              label: false,
              fields: [
                { name: "metaTitle", label: "Browser tab title", type: "text", maxLength: 60, defaultValue: d.seo.metaTitle, admin: { description: "“| TerraLearn” is added automatically." } },
                { name: "metaDescription", label: "Search description", type: "textarea", maxLength: 160, defaultValue: d.seo.metaDescription, admin: { description: "Shown under the page title in Google and in link previews." } },
              ],
            },
          ],
        },
      ],
    },
  ],
};

import type { ArrayField, CollectionBeforeValidateHook, CollectionConfig, Field, Validate } from "payload";
import { TOPIC_COLOURS, TOPIC_ICONS } from "@/components/pages/sdg/sdg-goals";
import { parsePastedQuestions } from "./parse-questions";

/**
 * Topics: the boxes on a subject page that uses the “Topics” layout, each
 * with its own page (videos, activities, quizzes, more information,
 * related). Edited from the subject (/admin → Categories → a subject →
 * Topics), so this list has no menu entry of its own. For the SDG Series
 * the topics are the 17 goals (made ready by a migration) with the UN
 * colours and icons; other subjects pick a colour and icon per topic.
 * The slug stays "sdg-goals" because the tables already exist.
 */

const httpsUrl: Validate<string | null | undefined> = (value) => {
  if (!value) return true;
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" || url.protocol === "http:" ? true : "Paste a full web address that starts with https://";
  } catch {
    return "Paste a full web address that starts with https://";
  }
};

type SourceData = { source?: string | null; show?: boolean | null } | undefined;

/**
 * A video picked from Videos, pasted as a link, or uploaded. Used for the
 * goals and the full series. `gated` shows the boxes only once “show” is ticked.
 */
export function videoSourceFields(gated = false): Field[] {
  const open = (siblingData: SourceData) => !gated || siblingData?.show === true;
  const always = (_: unknown, siblingData: SourceData) => open(siblingData);
  const sourceIs = (source: string) => (_: unknown, siblingData: SourceData) => open(siblingData) && siblingData?.source === source;
  return [
    {
      name: "source",
      label: "Where is the video?",
      type: "radio",
      defaultValue: "episode",
      options: [
        { label: "An episode in Videos", value: "episode" },
        { label: "A link (YouTube, Vimeo or a video file)", value: "url" },
        { label: "Upload a video file", value: "upload" },
      ],
      admin: { layout: "horizontal", condition: always },
    },
    { name: "episode", type: "relationship", relationTo: "videos", admin: { condition: sourceIs("episode") } },
    {
      name: "url",
      label: "Link",
      type: "text",
      validate: httpsUrl,
      admin: { condition: sourceIs("url"), placeholder: "https://www.youtube.com/watch?v=…" },
    },
    {
      name: "file",
      label: "Video file",
      type: "upload",
      relationTo: "media",
      filterOptions: { mimeType: { contains: "video" } },
      admin: { condition: sourceIs("upload"), description: "MP4 or WebM." },
    },
    {
      name: "title",
      type: "text",
      maxLength: 160,
      admin: { condition: always, description: "Leave empty to use the episode's title." },
    },
    {
      name: "picture",
      type: "upload",
      relationTo: "media",
      filterOptions: { mimeType: { contains: "image" } },
      admin: { condition: always, description: "Shown before it plays. Leave empty to use the episode's or YouTube's picture." },
    },
  ];
}

function linksField(name: string, label: string, singular: string, description: string): ArrayField {
  return {
    name,
    label,
    type: "array",
    labels: { singular, plural: label },
    admin: { description, initCollapsed: true },
    fields: [
      { name: "title", type: "text", required: true, maxLength: 160 },
      { name: "description", type: "textarea", maxLength: 400 },
      { name: "url", label: "Link", type: "text", required: true, validate: httpsUrl, admin: { placeholder: "https://…" } },
    ],
  };
}

/** The topic's web address from its name, when the slug box is left empty. */
export function topicSlug(name: string): string {
  return (
    name
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "topic"
  );
}

const fillSlug: CollectionBeforeValidateHook = ({ data }) => {
  if (data && typeof data.name === "string" && !(typeof data.slug === "string" && data.slug.trim())) {
    return { ...data, slug: topicSlug(data.name) };
  }
  return data;
};

/** “Paste questions”: adds the pasted questions after the ones already there, then empties the box. */
const addPastedQuestions: CollectionBeforeValidateHook = ({ data }) => {
  const pasted = typeof data?.pasteQuestions === "string" ? parsePastedQuestions(data.pasteQuestions) : [];
  if (!data || pasted.length === 0) return data;
  const existing: unknown[] = Array.isArray(data.questions) ? data.questions : [];
  return { ...data, questions: [...existing, ...pasted], pasteQuestions: "" };
};

export const SdgGoals: CollectionConfig = {
  slug: "sdg-goals",
  labels: { singular: "Topic", plural: "Topics" },
  defaultSort: "number",
  admin: {
    group: "Content Manager",
    useAsTitle: "name",
    description:
      "Topics are edited from their subject: Categories → the subject → Topics. A topic shows “Coming soon” until it has a video, an activity or a quiz; empty sections don't show.",
    defaultColumns: ["number", "name", "subject", "updatedAt"],
    listSearchableFields: ["name"],
    pagination: { defaultLimit: 50 },
  },
  hooks: { beforeValidate: [fillSlug, addPastedQuestions] },
  fields: [
    {
      name: "subject",
      type: "relationship",
      relationTo: "categories",
      required: true,
      index: true,
      admin: { position: "sidebar", description: "The subject this topic belongs to." },
    },
    {
      type: "row",
      fields: [
        {
          name: "number",
          type: "number",
          required: true,
          min: 1,
          max: 99,
          admin: { width: "20%", description: "Its place in the list. For the SDG Series, the goal number." },
        },
        { name: "name", type: "text", required: true, maxLength: 120, admin: { width: "50%" } },
        {
          name: "slug",
          type: "text",
          required: true,
          index: true,
          admin: { width: "30%", description: "The end of the web address. Leave empty to make it from the name." },
        },
      ],
    },
    {
      type: "row",
      fields: [
        {
          name: "colour",
          type: "select",
          defaultValue: "blue",
          options: Object.entries(TOPIC_COLOURS).map(([value, { label }]) => ({ label, value })),
          admin: { width: "50%", description: "Not used for the SDG Series (it keeps the UN colours)." },
        },
        {
          name: "icon",
          type: "select",
          defaultValue: "book",
          options: Object.entries(TOPIC_ICONS).map(([value, label]) => ({ label, value })),
          admin: { width: "50%", description: "Not used for the SDG Series (it keeps the UN icons)." },
        },
      ],
    },
    {
      name: "description",
      type: "textarea",
      maxLength: 600,
      admin: { description: "One or two sentences under the topic's name." },
    },
    {
      type: "tabs",
      tabs: [
        {
          label: "Watch",
          description: "Videos side by side. Add as many as the topic needs.",
          fields: [
            {
              name: "videos",
              type: "array",
              labels: { singular: "Video", plural: "Videos" },
              admin: { initCollapsed: true },
              fields: videoSourceFields(),
            },
          ],
        },
        {
          label: "Put your knowledge into action",
          fields: [linksField("activities", "Activities", "Activity", "Links to interactive activities. Visitors who aren't signed in are asked to sign up first.")],
        },
        {
          label: "Quizzes",
          description:
            "The questions children answer on this topic's page, in order. Tick the right answer for each; tick more than one for a “tick all that apply” question. A question shows on the site once it has a ticked answer.",
          fields: [
            {
              name: "pasteQuestions",
              label: "Paste questions",
              type: "textarea",
              admin: {
                rows: 6,
                placeholder: "QUESTION 1\nWhy could the flood push her family into difficulty?\nA. Because all businesses must close\nB. Because she may lose her goods and income\nC. Because customers no longer need her products",
                description:
                  "Optional quick way in: paste questions with options A., B., C. and save. They're added below; then tick the right answers and save again.",
              },
            },
            {
              name: "questions",
              type: "array",
              labels: { singular: "Question", plural: "Questions" },
              admin: { initCollapsed: true, components: { RowLabel: "@/components/admin/quiz-row-labels#QuestionRowLabel" } },
              fields: [
                { name: "question", type: "text", required: true, maxLength: 300 },
                {
                  name: "answers",
                  label: "Options",
                  type: "array",
                  minRows: 2,
                  maxRows: 8,
                  labels: { singular: "Option", plural: "Options" },
                  admin: { components: { RowLabel: "@/components/admin/quiz-row-labels#OptionRowLabel" } },
                  fields: [
                    {
                      type: "row",
                      fields: [
                        { name: "text", label: "Option", type: "text", required: true, maxLength: 200, admin: { width: "75%" } },
                        { name: "correct", label: "Right answer", type: "checkbox", admin: { width: "25%" } },
                      ],
                    },
                  ],
                },
                { name: "why", label: "Why (shown after checking, optional)", type: "textarea", maxLength: 400 },
              ],
            },
            {
              // Kept from the first version (quizzes holding questions) so no data is lost;
              // the migration copied its questions into “questions” above.
              name: "quizzes",
              type: "array",
              admin: { hidden: true },
              fields: [
                { name: "title", type: "text", maxLength: 120 },
                {
                  name: "questions",
                  type: "array",
                  fields: [
                    { name: "question", type: "text", maxLength: 300 },
                    {
                      name: "answers",
                      type: "array",
                      fields: [
                        { name: "text", type: "text", maxLength: 160 },
                        { name: "correct", type: "checkbox" },
                      ],
                    },
                    { name: "why", type: "textarea", maxLength: 400 },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "More information",
          fields: [
            { name: "moreText", label: "Text", type: "richText" },
            {
              name: "moreVideo",
              label: "Explainer video (optional)",
              type: "group",
              fields: [
                { name: "show", label: "Add an explainer video", type: "checkbox" },
                ...videoSourceFields(true),
              ],
            },
            linksField("moreLinks", "Links", "Link", "Websites to read more."),
          ],
        },
        {
          label: "Related",
          fields: [linksField("related", "Related", "Related item", "Another episode, video or page to watch next. Paste its link.")],
        },
      ],
    },
  ],
};

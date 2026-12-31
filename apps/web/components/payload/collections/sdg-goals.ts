import type { ArrayField, CollectionConfig, Field, Validate } from "payload";

/**
 * SDG goals: one entry per Sustainable Development Goal (all 17 are made
 * ready by the migration). Shown on the SDG Series page and each goal's
 * own page. A goal shows “Coming soon” until it has a video, an activity
 * or a quiz. Colours and icons are fixed by the goal number
 * (components/pages/sdg/sdg-goals.ts).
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

const isCorrect = (answer: unknown): boolean =>
  typeof answer === "object" && answer !== null && Reflect.get(answer, "correct") === true;
const oneCorrectAnswer: Validate<unknown[] | null | undefined> = (value) => {
  const correct = (value ?? []).filter(isCorrect).length;
  return correct === 1 ? true : "Tick exactly one answer as the correct one.";
};

export const SdgGoals: CollectionConfig = {
  slug: "sdg-goals",
  labels: { singular: "SDG goal", plural: "SDG goals" },
  defaultSort: "number",
  admin: {
    group: "Content Manager",
    useAsTitle: "name",
    description:
      "The 17 goals of the SDG Series. Add videos, activities and quizzes to a goal; “Coming soon” goes away by itself once it has one. Empty sections don't show.",
    defaultColumns: ["number", "name", "updatedAt"],
    listSearchableFields: ["name"],
    pagination: { defaultLimit: 25 },
  },
  fields: [
    {
      type: "row",
      fields: [
        { name: "number", type: "number", required: true, unique: true, min: 1, max: 17, admin: { width: "20%", readOnly: true } },
        { name: "name", type: "text", required: true, maxLength: 120, admin: { width: "50%" } },
        { name: "slug", type: "text", required: true, unique: true, index: true, admin: { width: "30%", description: "The end of the goal's web address." } },
      ],
    },
    {
      name: "description",
      type: "textarea",
      maxLength: 600,
      admin: { description: "One or two sentences under the goal's name." },
    },
    {
      type: "tabs",
      tabs: [
        {
          label: "Watch",
          description: "Videos side by side. Add as many as the goal needs.",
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
          description: "Add as many quizzes as you like. Each answer choice is a line; tick the right one.",
          fields: [
            {
              name: "quizzes",
              type: "array",
              labels: { singular: "Quiz", plural: "Quizzes" },
              admin: { initCollapsed: true },
              fields: [
                { name: "title", type: "text", required: true, maxLength: 120 },
                {
                  name: "questions",
                  type: "array",
                  minRows: 1,
                  labels: { singular: "Question", plural: "Questions" },
                  fields: [
                    { name: "question", type: "text", required: true, maxLength: 300 },
                    {
                      name: "answers",
                      type: "array",
                      minRows: 2,
                      maxRows: 4,
                      validate: oneCorrectAnswer,
                      labels: { singular: "Answer", plural: "Answers" },
                      fields: [
                        {
                          type: "row",
                          fields: [
                            { name: "text", type: "text", required: true, maxLength: 160, admin: { width: "75%" } },
                            { name: "correct", label: "Correct answer", type: "checkbox", admin: { width: "25%" } },
                          ],
                        },
                      ],
                    },
                    { name: "why", label: "Why (shown after answering)", type: "textarea", maxLength: 400 },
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

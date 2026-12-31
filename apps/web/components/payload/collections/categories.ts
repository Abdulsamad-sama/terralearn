import type { CollectionConfig, Field, GroupField } from "payload";
import { videoSourceFields } from "@/components/payload/collections/sdg-goals";
import { DEFAULT_SDG_WORDS } from "@/components/pages/sdg/sdg-content";
import { CLASS_LEVELS, SUBJECT_COLOURS, SUBJECT_ICONS } from "@/components/pages/library/library-content";

/** The classes a subject or video is for (Primary 1 – JSS 3), shared with Videos. */
export const classesField = (description: string) =>
  ({
    name: "classes",
    label: "Classes",
    type: "select",
    hasMany: true,
    options: Object.entries(CLASS_LEVELS).map(([value, label]) => ({ label, value })),
    admin: { description },
  }) as const;


const W = DEFAULT_SDG_WORDS;
type LayoutData = { layout?: string | null } | undefined;
const isGoalsSeries = (_: unknown, siblingData: LayoutData) => siblingData?.layout === "goals";
const word = (name: string, label: string, placeholder: string, textarea = false): Field =>
  textarea
    ? { name, label, type: "textarea", maxLength: 300, admin: { placeholder } }
    : { name, label, type: "text", maxLength: 300, admin: { placeholder } };

/**
 * The Topics layout (first made for the SDG Series): a subject page with
 * “Watch the full series” and a box per topic, each with its own page.
 * Other subjects keep the list of episodes until switched over.
 */
const seriesField: GroupField = {
  name: "series",
  label: "Subject page layout",
  type: "group",
  admin: {
    description: "“List of episodes” is the usual subject page. “Topics” shows Watch the full series and a box per topic (like the SDG Series); add the topics under Topics below.",
  },
  fields: [
    {
      name: "layout",
      label: "Page layout",
      type: "select",
      defaultValue: "episodes",
      options: [
        { label: "List of episodes", value: "episodes" },
        { label: "Topics: full series + a box per topic (like the SDG Series)", value: "goals" },
      ],
    },
    {
      name: "useSdgColours",
      label: "Use the UN goal colours and icons (SDG Series)",
      type: "checkbox",
      admin: {
        condition: isGoalsSeries,
        description: "Ticked for the SDG Series: topic 1 is Goal 1, and so on. Untick for other subjects to pick each topic's colour and icon.",
      },
    },
    {
      type: "collapsible",
      label: "Watch the complete series",
      admin: { condition: isGoalsSeries, initCollapsed: true },
      fields: [
        {
          name: "fullSeries",
          label: "Videos in the full series",
          type: "array",
          labels: { singular: "Video", plural: "Videos" },
          admin: {
            initCollapsed: true,
            description: "Played one after another. Leave empty to play every published episode of this subject in order.",
          },
          fields: videoSourceFields(),
        },
        {
          name: "fullSeriesPicture",
          label: "Picture for the full series",
          type: "upload",
          relationTo: "media",
          filterOptions: { mimeType: { contains: "image" } },
          admin: { description: "The wide picture with the play button. Leave empty to use the subject's picture." },
        },
        word("fullSeriesButton", "Button", W.fullSeriesButton),
        word("fullSeriesTitle", "Title on the picture", W.fullSeriesTitle),
        word("fullSeriesNote", "Line on the picture", W.fullSeriesNote),
      ],
    },
    {
      type: "collapsible",
      label: "Words on the page",
      admin: { condition: isGoalsSeries, initCollapsed: true },
      fields: [
        word("topicWord", "What a topic is called (e.g. Goal, Topic, Unit)", "Goal / Topic"),
        word("eyebrow", "Small line above the title", W.eyebrow),
        word("goalsEyebrow", "Small line above the goals", W.goalsEyebrow),
        word("goalsHeading", "Goals heading", W.goalsHeading),
        word("goalsIntro", "Line under the goals heading", W.goalsIntro),
        word("comingSoon", "Label on goals with no content yet", W.comingSoon),
        word("watchHeading", "Section: watch", W.sections.watch),
        word("activitiesHeading", "Section: activities", W.sections.activities),
        word("quizzesHeading", "Section: quizzes", W.sections.quizzes),
        word("moreHeading", "Section: more information", W.sections.more),
        word("relatedHeading", "Section: related", W.sections.related),
        word("signUpNudge", "Line under the videos (visitors)", W.signUp.nudge),
        word("signUpTitle", "Sign-up box: title", W.signUp.title),
        word("signUpText", "Sign-up box: text", W.signUp.text, true),
        word("signUpButton", "Sign-up box: button", W.signUp.button),
        word("logInLabel", "Sign-up box: log-in link", W.signUp.logIn),
      ],
    },
  ],
};

export const Categories: CollectionConfig = {
  slug: "categories",
  // Each category is a subject in the Learning Library (/explore), with
  // its own page of episodes at /categories/<slug>.
  labels: { singular: "Category", plural: "Categories" },
  defaultSort: "sortOrder",
  admin: {
    group: "Content Manager",
    useAsTitle: "name",
    description:
      "The subjects in the Learning Library. A subject with no published videos shows “Coming soon”; once its first video is published it opens on its own.",
    defaultColumns: ["name", "slug", "showInLibrary", "sortOrder", "_status", "updatedAt"],
    listSearchableFields: ["name", "slug"],
    components: {
      edit: {
        beforeDocumentControls: ["@/components/admin/cms-guide-help-button#CMSGuideHelpButton"],
      },
    },
  },
  versions: { drafts: true },
  fields: [
    { name: "name", type: "text", required: true, maxLength: 100, admin: { placeholder: "e.g. Forest Guardians" } },
    { name: "slug", type: "text", required: true, unique: true, index: true, admin: { placeholder: "forest-guardians" } },
    {
      name: "description",
      type: "textarea",
      maxLength: 2000,
      admin: {
        placeholder: "Describe the stories grouped in this category.",
        description: "Shown on the subject's box in the Learning Library and at the top of its page. One or two short sentences.",
      },
    },
    classesField("Who the subject is for. Shown as tags (e.g. Primary 1 – 5, JSS 1 – 3) and used by the Class filter."),
    {
      type: "row",
      fields: [
        {
          name: "icon",
          label: "Icon",
          type: "select",
          defaultValue: "globe",
          options: Object.entries(SUBJECT_ICONS).map(([value, label]) => ({ label, value })),
          admin: { width: "50%", description: "Shown while the subject has no picture." },
        },
        {
          name: "colour",
          label: "Icon colour",
          type: "select",
          defaultValue: "blue",
          options: Object.entries(SUBJECT_COLOURS).map(([value, label]) => ({ label, value })),
          admin: { width: "50%" },
        },
      ],
    },
    {
      name: "cover",
      label: "Picture",
      type: "upload",
      relationTo: "media",
      admin: {
        position: "sidebar",
        description: "Shown on the subject's box once it has videos. Leave empty to use the first episode's picture.",
      },
    },
    {
      name: "showInLibrary",
      label: "Show in the Learning Library",
      type: "checkbox",
      defaultValue: true,
      admin: { position: "sidebar", description: "Untick to keep this category off the Learning Library page." },
    },
    {
      name: "sortOrder",
      type: "number",
      required: true,
      defaultValue: 0,
      min: 0,
      admin: { position: "sidebar", description: "Lower numbers come first in the Learning Library." },
    },
    seriesField,
    {
      name: "topicsList",
      type: "ui",
      label: "Topics",
      admin: {
        condition: (data) => data?.series?.layout === "goals",
        components: { Field: "@/components/admin/subject-topics-field#SubjectTopicsField" },
      },
    },
    {
      name: "videos",
      type: "join",
      collection: "videos",
      on: "categories",
      defaultSort: "sortOrder",
      defaultLimit: 100,
      admin: {
        allowCreate: false,
        defaultColumns: ["title", "providerVideoId", "sortOrder", "_status"],
      },
    },
  ],
};

import type { Field, GlobalConfig } from "payload";
import { DEFAULT_LIBRARY } from "@/components/pages/library/library-content";
import { editorValueFromStyled, type StyledText } from "@/components/pages/site-wide/styled-text-data";
import { styledTextField } from "@/components/payload/fields/styled-text";
import { textStyleField } from "@/components/payload/fields/text-style";

/**
 * Learning Library page — what /admin → Learning Library page edits: the
 * words on /explore and on every subject's page (/categories/<subject>).
 * The subjects themselves are Categories; their episodes are Videos.
 */

const d = DEFAULT_LIBRARY;

/** A text box with a toolbar, starting with the designed words. */
function words(name: string, label: string, text: StyledText, required = false): Field {
  const field = styledTextField({ name, label, required });
  // A function, so the words fill the box when the screen opens instead of
  // becoming a database default (the migration tool can't write
  // apostrophes in those).
  return { ...field, defaultValue: text.length > 0 ? () => editorValueFromStyled(text) : undefined };
}

/** A one-line box starting with the designed words (a function, for the same reason). */
function line(name: string, label: string, value: string, maxLength: number, description?: string, width?: "50%"): Field {
  return { name, label, type: "text", maxLength, defaultValue: () => value, admin: { description, width } };
}

const pair = (a: Field, b: Field): Field => ({ type: "row", fields: [a, b] });

export const LibraryPage: GlobalConfig = {
  slug: "libraryPage",
  label: "Learning Library page",
  admin: {
    group: "Content Manager",
    description:
      "The words on the Learning Library (/explore) and on each subject's page. To add or change a subject, go to Categories; to add an episode, go to Videos and choose its subject. Click Save and the website updates within a few seconds.",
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
          description: "The title, the line under it and the search box.",
          fields: [
            {
              name: "hero",
              type: "group",
              label: false,
              fields: [
                words("title", "Page title", d.hero.title, true),
                textStyleField("Title style", "titleStyle"),
                words("intro", "Line under the title", d.hero.intro),
                line("searchPlaceholder", "Hint inside the search box", d.hero.searchPlaceholder, 80),
              ],
            },
          ],
        },
        {
          label: "2. Filters & subjects",
          description: "The filter panel on the left and the words on the subject boxes.",
          fields: [
            {
              name: "filters",
              type: "group",
              label: "Filter panel",
              fields: [
                pair(line("heading", "Panel heading", d.filters.heading, 30, undefined, "50%"), line("clearLabel", "Clear link", d.filters.clearLabel, 30, undefined, "50%")),
                pair(line("subjectLabel", "Subject heading", d.filters.subjectLabel, 30, undefined, "50%"), line("allSubjectsLabel", "“All” button", d.filters.allSubjectsLabel, 30, undefined, "50%")),
                pair(line("classLabel", "Class heading", d.filters.classLabel, 30, undefined, "50%"), line("soonTag", "Small tag on subjects without videos", d.filters.soonTag, 12, undefined, "50%")),
              ],
            },
            {
              name: "results",
              type: "group",
              label: "Subject boxes",
              fields: [
                pair(line("allHeading", "Heading above the boxes", d.results.allHeading, 40, undefined, "50%"), line("episodesWord", "Word after the number of episodes", d.results.episodesWord, 20, "e.g. “9 episodes”.", "50%")),
                pair(line("watchLink", "Link on a subject with videos", d.results.watchLink, 40, undefined, "50%"), line("comingSoon", "Label on a subject without videos", d.results.comingSoon, 30, undefined, "50%")),
                line("noMatch", "Message when nothing matches", d.results.noMatch, 160),
              ],
            },
          ],
        },
        {
          label: "3. Subject pages",
          description: "The words on each subject's page of episodes. Its title, line and class tags come from the subject in Categories.",
          fields: [
            {
              name: "subjectPage",
              type: "group",
              label: false,
              fields: [
                pair(line("backLabel", "Link back to the library", d.subjectPage.backLabel, 40, undefined, "50%"), line("episodesHeading", "Heading above the episodes", d.subjectPage.episodesHeading, 40, undefined, "50%")),
                line("searchPlaceholder", "Hint inside the search box", d.subjectPage.searchPlaceholder, 80),
                line("noMatch", "Message when no episode matches", d.subjectPage.noMatch, 160),
                line("emptyText", "Message on a subject with no videos yet", d.subjectPage.emptyText, 160),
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

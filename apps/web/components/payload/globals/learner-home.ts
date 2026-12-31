import type { Field, GlobalConfig } from "payload";
import { DEFAULT_LEARNER_HOME } from "@/components/pages/learner-home/learner-home-content";

/**
 * Learning app home — what /admin → Learning app home edits: the words on a
 * child's home in the learning app, and the Challenge of the week. The
 * subjects and episodes come from Categories and Videos, as on /explore.
 */

const d = DEFAULT_LEARNER_HOME;

/** A one-line box starting with the designed words (a function, so the migration tool never writes them). */
function line(name: string, label: string, value: string, maxLength: number, description?: string): Field {
  return { name, label, type: "text", maxLength, defaultValue: () => value, admin: { description } };
}

export const LearnerHome: GlobalConfig = {
  slug: "learnerHome",
  label: "Learning app home",
  admin: {
    group: "Content Manager",
    description:
      "The words children see on their home in the learning app (learn.terralearn.org), and the Challenge of the week. Subjects and episodes come from Categories and Videos. Click Save and the app updates within a few minutes.",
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
          label: "1. Greeting",
          description: "Under “Hi, <child’s name>!” at the top of the home.",
          fields: [{ name: "greeting", type: "group", label: false, fields: [line("line", "Line under the greeting", d.greeting.line, 80)] }],
        },
        {
          label: "2. Challenge of the week",
          description: "A short task for children to try. Change the challenge and every child can tick it off again.",
          fields: [
            {
              name: "challenge",
              type: "group",
              label: false,
              fields: [
                { name: "show", label: "Show the Challenge of the week", type: "checkbox", defaultValue: false, admin: { description: "Leave unticked until there is a challenge to show." } },
                line("label", "Small heading", d.challenge.label, 40),
                {
                  name: "prompt",
                  label: "The challenge",
                  type: "textarea",
                  maxLength: 200,
                  admin: { description: "One or two short sentences, e.g. “Find three things at home that could be used again instead of being thrown away.”" },
                  validate: (value: unknown, { siblingData }: { siblingData: { show?: boolean } }) =>
                    siblingData?.show && !(typeof value === "string" && value.trim()) ? "Write the challenge, or untick “Show the Challenge of the week”." : true,
                },
                line("buttonLabel", "Button", d.challenge.buttonLabel, 30),
                line("doneMessage", "Message after the child ticks it off", d.challenge.doneMessage, 120),
              ],
            },
          ],
        },
        {
          label: "3. Section headings",
          description: "The headings on the child’s Home, Learning Library and My Progress pages.",
          fields: [
            {
              name: "headings",
              type: "group",
              label: false,
              fields: [
                line("continueLabel", "Above the episode to carry on with", d.headings.continueLabel, 40),
                line("library", "Learning Library section", d.headings.library, 60),
                line("libraryIntro", "Line under the Learning Library page title", d.headings.libraryIntro, 160),
                line("recommended", "Stories picked for the child’s class", d.headings.recommended, 60),
                line("journey", "Numbers section", d.headings.journey, 60),
                line("badges", "Badges section", d.headings.badges, 60),
                line("favourites", "Favourites section", d.headings.favourites, 60),
                line("favouritesEmpty", "Favourites, before anything is saved", d.headings.favouritesEmpty, 120),
                line("progressIntro", "Line under the My Progress page title", d.headings.progressIntro, 160),
              ],
            },
          ],
        },
      ],
    },
  ],
};

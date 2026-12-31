import type { Field, GlobalConfig } from "payload";
import { DEFAULT_BOOK_A_DEMO } from "@/components/pages/book-a-demo/book-a-demo-content";
import { NAME_BOX, whatsAppDigits, type EnquiryKind } from "@/components/pages/enquiry-form/enquiry-form-content";
import type { EnquiryPageContent } from "@/components/pages/enquiry-form/enquiry-page";
import { DEFAULT_PARTNER } from "@/components/pages/partner-with-us/partner-with-us-content";
import { editorValueFromStyled, type StyledText } from "@/components/pages/site-wide/styled-text-data";
import { styledTextField } from "@/components/payload/fields/styled-text";
import { textStyleField } from "@/components/payload/fields/text-style";

/**
 * Book a Demo page and Partner with Us page — what /admin edits for
 * /book-a-demo and /partner-with-us. Every field starts with the approved
 * wording. Messages people send are in /admin → Inquiries.
 *
 * Default words are given as functions, so they fill the boxes when the
 * screen opens instead of becoming database defaults.
 */

function words(name: string, label: string, text: StyledText): Field {
  return { ...styledTextField({ name, label, required: true }), defaultValue: () => editorValueFromStyled(text) };
}

function line(name: string, label: string, value: string, maxLength: number, description?: string): Field {
  return { name, label, type: "text", maxLength, defaultValue: () => value, admin: { description, width: "50%" } };
}

const pair = (...fields: Field[]): Field => ({ type: "row", fields });

/** A list of choices the editor can add to, remove from and reorder. */
function choices(name: string, label: string, values: string[], description: string): Field {
  return {
    name,
    label,
    type: "array",
    labels: { singular: "Choice", plural: "Choices" },
    maxRows: 10,
    admin: { description },
    defaultValue: () => values.map((value) => ({ label: value })),
    fields: [{ name: "label", label: "Text", type: "text", required: true, maxLength: 40 }],
  };
}

const DRAG = "Drag ⠿ to reorder.";

function demoQuestions({ form }: EnquiryPageContent): Field[] {
  return [
    line("whoLabel", "First question", form.whoLabel, 60),
    {
      name: "who",
      label: "Its choices",
      type: "array",
      labels: { singular: "Choice", plural: "Choices" },
      maxRows: 8,
      admin: { description: DRAG },
      defaultValue: () => form.who,
      fields: [
        pair(
          { name: "label", label: "Text", type: "text", required: true, maxLength: 40, admin: { width: "50%" } },
          {
            name: "nameBox",
            label: "School or organisation name box",
            type: "select",
            required: true,
            defaultValue: "required",
            options: Object.entries(NAME_BOX).map(([value, label]) => ({ value, label })),
            admin: { width: "50%" },
          },
        ),
      ],
    },
    line("learnersLabel", "Number of learners: label", form.learnersLabel, 60),
    choices("learners", "Number of learners: choices", form.learners, `${DRAG} Remove them all to hide this box.`),
  ];
}

function partnerQuestions({ form }: EnquiryPageContent): Field[] {
  return [
    line("interestsLabel", "First question", form.interestsLabel, 60),
    {
      name: "interests",
      label: "Its choices",
      type: "array",
      labels: { singular: "Choice", plural: "Choices" },
      maxRows: 10,
      admin: { description: `People can choose any number. ${DRAG}` },
      defaultValue: () => form.interests.map(({ label, nameBox }) => ({ label, organisationOptional: nameBox === "optional" })),
      fields: [
        { name: "label", label: "Text", type: "text", required: true, maxLength: 40 },
        { name: "organisationOptional", label: "People who pick this can leave out their organisation", type: "checkbox", defaultValue: false },
      ],
    },
    line("whoLabel", "Type of organisation: label", form.whoLabel, 60),
    choices("who", "Type of organisation: choices", form.who.map((choice) => choice.label), DRAG),
  ];
}

function whatsAppFields({ whatsApp }: EnquiryPageContent): Field {
  return {
    name: "whatsApp",
    type: "group",
    label: "WhatsApp button",
    fields: [
      pair(
        {
          name: "number",
          label: "WhatsApp number",
          type: "text",
          maxLength: 30,
          defaultValue: () => whatsApp.number,
          admin: { width: "50%", description: "With the country code, e.g. +234 … The button is hidden while this is empty." },
          validate: (value: string | null | undefined) =>
            !value?.trim() || whatsAppDigits(value) ? true : "Start with the country code, e.g. +234 for Nigeria, without the first 0.",
        },
        line("label", "Button text", whatsApp.label, 40),
      ),
      line("message", "Message already typed for them", whatsApp.message, 160, "They can change it before sending."),
    ],
  };
}

function enquiryGlobal(kind: EnquiryKind, slug: string, label: string, path: string, d: EnquiryPageContent): GlobalConfig {
  const { form } = d;
  return {
    slug,
    label,
    admin: {
      group: "Content Manager",
      description: `The page at ${path}. Click Save and the website updates within a few seconds. What people send is in Inquiries.`,
      components: { elements: { beforeDocumentControls: ["@/components/admin/cms-guide-help-button#CMSGuideHelpButton"] } },
    },
    fields: [
      {
        type: "tabs",
        tabs: [
          {
            label: "1. Top of page",
            fields: [words("title", "Page title", d.title), textStyleField("Title style", "titleStyle"), words("intro", "Line under the title", d.intro)],
          },
          {
            label: "2. The form",
            description: "The questions, in the order people see them.",
            fields: [
              {
                name: "form",
                type: "group",
                label: false,
                fields: [
                  ...(kind === "demo" ? demoQuestions(d) : partnerQuestions(d)),
                  pair(line("nameLabel", "Name box: label", form.nameLabel, 60), line("emailLabel", "Email box: label", form.emailLabel, 60)),
                  line("organisationLabel", "Organisation box: label", form.organisationLabel, 60),
                  pair(line("messageLabel", "Message box: label", form.messageLabel, 60), line("messagePlaceholder", "Message box: hint inside", form.messagePlaceholder, 80)),
                ],
              },
            ],
          },
          {
            label: "3. Buttons & thank you",
            fields: [
              line("buttonLabel", "Blue button", form.buttonLabel, 40),
              whatsAppFields(d),
              line("successHeading", "After sending: heading", form.successHeading, 60),
              line("successMessage", "After sending: message", form.successMessage, 200),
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
                  { name: "metaTitle", label: "Browser tab title", type: "text", maxLength: 60, defaultValue: () => d.seo.metaTitle, admin: { description: "“| TerraLearn” is added automatically." } },
                  { name: "metaDescription", label: "Search description", type: "textarea", maxLength: 160, defaultValue: () => d.seo.metaDescription, admin: { description: "Shown under the page title in Google and in link previews." } },
                ],
              },
            ],
          },
        ],
      },
    ],
  };
}

export const DemoPage = enquiryGlobal("demo", "demoPage", "Book a Demo page", "/book-a-demo", DEFAULT_BOOK_A_DEMO);
export const PartnerPage = enquiryGlobal("partner", "partnerPage", "Partner with Us page", "/partner-with-us", DEFAULT_PARTNER);

import type { CollectionConfig, Field } from "payload";
import { EMAIL_TYPES, EMAIL_TYPE_LABELS, type EmailType } from "@/lib/email/types";

function preferenceGroup(type: EmailType): Field {
  return {
    name: type,
    label: EMAIL_TYPE_LABELS[type],
    type: "group",
    fields: [
      {
        name: "status",
        type: "select",
        required: true,
        defaultValue: "unset",
        options: [
          { label: "Not set", value: "unset" },
          { label: "Opted in", value: "opted_in" },
          { label: "Opted out", value: "opted_out" },
        ],
      },
      { name: "updatedAt", type: "date" },
      { name: "source", type: "text", maxLength: 160 },
    ],
  };
}

export const EmailPreferences: CollectionConfig = {
  slug: "email-preferences",
  labels: { singular: "Email Preference", plural: "Email Preferences" },
  admin: {
    group: "Content Manager",
    useAsTitle: "email",
    listSearchableFields: ["email"],
    defaultColumns: ["email", "unsubscribedAll", "suppressed", "suppressedReason", "updatedAt"],
    description:
      "One record per email address tracking opt-ins, opt-outs, and bounce/complaint suppressions. Updated automatically by sign-ups, unsubscribe links, and Resend webhooks.",
  },
  fields: [
    { name: "email", type: "email", required: true, unique: true, index: true },
    ...EMAIL_TYPES.map(preferenceGroup),
    {
      name: "unsubscribedAll",
      label: "Unsubscribed from all",
      type: "checkbox",
      defaultValue: false,
    },
    { name: "unsubscribedAllAt", label: "Unsubscribed from all on", type: "date" },
    { name: "unsubscribedAllSource", label: "Unsubscribed from all via", type: "text", maxLength: 160 },
    {
      name: "suppressed",
      label: "Suppressed (bounced or complained)",
      type: "checkbox",
      defaultValue: false,
      admin: { readOnly: true },
    },
    {
      name: "suppressedReason",
      label: "Suppression reason",
      type: "select",
      options: [
        { label: "Bounced", value: "bounced" },
        { label: "Complained (spam)", value: "complained" },
      ],
      admin: { readOnly: true },
    },
    { name: "suppressedAt", label: "Suppressed on", type: "date", admin: { readOnly: true } },
  ],
};


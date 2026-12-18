import type { Field } from "payload";
import {
  SITE_LINK_HELP,
  siteLinkFieldComponent,
  validateOptionalSiteLink,
  validateSiteLink,
} from "@/components/payload/globals/site-link";

/** Fields shared by the page screens in /admin (Home, Schools & Organisations). */

/** A button: "Text shown" and "Link" side by side. */
export function buttonFields(prefix: string, label: string, defaults: { label: string; href: string } | null, required: boolean): Field {
  return {
    type: "row",
    fields: [
      {
        name: `${prefix}Label`,
        label: `${label}: text shown`,
        type: "text",
        required,
        maxLength: 40,
        defaultValue: defaults?.label,
        admin: { width: "50%", description: required ? undefined : "Leave text and link empty to hide this button." },
      },
      {
        name: `${prefix}Url`,
        label: `${label}: link`,
        type: "text",
        required,
        validate: required ? validateSiteLink : validateOptionalSiteLink,
        defaultValue: defaults?.href,
        admin: { width: "50%", description: SITE_LINK_HELP, components: siteLinkFieldComponent },
      },
    ],
  };
}

export const showField = (label: string): Field => ({
  name: "show",
  label,
  type: "checkbox",
  defaultValue: true,
});

export function imageField(name: string, label: string, description: string): Field {
  return {
    name,
    label,
    type: "upload",
    relationTo: "media",
    admin: { description },
  };
}

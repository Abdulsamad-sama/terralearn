import type { Field, GlobalConfig, Validate } from "payload";
import { DEFAULT_COLOUR_SCHEME, isValidHexColor, type BuiltInColourKey } from "@/lib/design/colour-scheme";

const httpsUrl: Validate = (value) => {
  if (value === null || value === undefined || value === "") return true;
  if (typeof value !== "string") return "Enter a valid HTTPS URL.";
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password
      ? true
      : "Social links must use HTTPS and cannot include credentials.";
  } catch {
    return "Enter a valid HTTPS URL.";
  }
};

const hexColorValidate: Validate = (value) => {
  if (value === null || value === undefined || value === "") return true;
  return isValidHexColor(value) ? true : "Enter a valid HEX colour (e.g. #234b38).";
};

function colourTokenGroup(key: BuiltInColourKey, label: string): Field {
  const defaults = DEFAULT_COLOUR_SCHEME[key];
  return {
    name: key,
    type: "group",
    label,
    admin: { hideGutter: true },
    fields: [
      {
        type: "row",
        fields: [
          {
            name: "name",
            type: "text",
            required: true,
            defaultValue: defaults.name,
            maxLength: 50,
            admin: { width: "40%" },
          },
          {
            name: "hex",
            type: "text",
            required: true,
            defaultValue: defaults.hex,
            validate: hexColorValidate,
            admin: {
              width: "60%",
              placeholder: defaults.hex,
              components: {
                Field: "@/components/admin/color-picker-field#ColorPickerField",
              },
            },
          },
        ],
      },
      {
        name: "description",
        type: "text",
        defaultValue: defaults.description ?? undefined,
        maxLength: 140,
      },
    ],
  };
}

export const SiteSettings: GlobalConfig = {
  slug: "siteSettings",
  label: "Site Settings",
  admin: {
    group: "Content Manager",
    components: {
      elements: {
        beforeDocumentControls: ["@/components/admin/cms-guide-help-button#CMSGuideHelpButton"],
      },
    },
  },
  fields: [
    { name: "siteName", type: "text", required: true, maxLength: 80, defaultValue: "TerraLearn", admin: { placeholder: "TerraLearn" } },
    { name: "tagline", type: "text", maxLength: 180, admin: { placeholder: "Stories for a brighter future" } },
    { name: "contactEmail", type: "email", admin: { placeholder: "hello@terralearn.org" } },
    { name: "socialLinks", type: "array", maxRows: 8, labels: { singular: "Social link", plural: "Social links" }, admin: { description: "Tells search engines which social accounts belong to TerraLearn. To show social links in the footer, add them in Footer → Link columns." }, fields: [
      { name: "label", type: "text", required: true, maxLength: 40, admin: { placeholder: "Instagram" } },
      { name: "url", type: "text", required: true, validate: httpsUrl, maxLength: 2048, admin: { placeholder: "https://instagram.com/terralearn" } },
    ] },
    { name: "footerText", type: "textarea", maxLength: 500, admin: { placeholder: "Not shown on the current website.", description: "Not used by the current footer. Edit the footer tagline in Footer → Tagline." } },
    { name: "logo", type: "upload", relationTo: "media" },
    { name: "defaultShareImage", type: "upload", relationTo: "media" },
    {
      name: "colourScheme",
      type: "group",
      label: "Appearance / Colour Scheme",
      admin: {
        description: "Centralised colour palette available across the website and in page section backgrounds.",
      },
      fields: [
        colourTokenGroup("primary", "Primary colour"),
        colourTokenGroup("secondary", "Secondary colour"),
        colourTokenGroup("accent", "Accent colour"),
        colourTokenGroup("background", "Background colour"),
        colourTokenGroup("surface", "Surface colour"),
        colourTokenGroup("darkBackground", "Dark background colour"),
        colourTokenGroup("lightBackground", "Light background colour"),
        {
          name: "customColors",
          type: "array",
          label: "Additional custom colours",
          labels: { singular: "Custom colour", plural: "Custom colours" },
          maxRows: 24,
          admin: {
            initCollapsed: true,
            description: "Add extra brand or campaign colours for use in page sections.",
          },
          fields: [
            {
              type: "row",
              fields: [
                {
                  name: "name",
                  type: "text",
                  required: true,
                  maxLength: 50,
                  admin: { width: "40%", placeholder: "e.g. Ocean Blue" },
                },
                {
                  name: "hex",
                  type: "text",
                  required: true,
                  defaultValue: "#267453",
                  validate: hexColorValidate,
                  admin: {
                    width: "60%",
                    placeholder: "#267453",
                    components: {
                      Field: "@/components/admin/color-picker-field#ColorPickerField",
                    },
                  },
                },
              ],
            },
            {
              name: "description",
              type: "text",
              maxLength: 140,
              admin: { placeholder: "Optional note on where to use this colour." },
            },
          ],
        },
      ],
    },
  ],
};

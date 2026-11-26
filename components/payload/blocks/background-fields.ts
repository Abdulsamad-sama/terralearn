import type { Field, Validate } from "payload";
import { isValidHexColor } from "@/lib/design/colour-scheme";

const optionalHexValidate: Validate = (value) => {
  if (value === null || value === undefined || value === "") return true;
  return isValidHexColor(value) ? true : "Enter a valid HEX colour (e.g. #234b38).";
};

const isImageOrVideo = (siblingData: Record<string, unknown> | undefined) =>
  siblingData?.type === "image" || siblingData?.type === "video";

const isImage = (siblingData: Record<string, unknown> | undefined) =>
  siblingData?.type === "image";

const isVideo = (siblingData: Record<string, unknown> | undefined) =>
  siblingData?.type === "video";

const hasOverlay = (siblingData: Record<string, unknown> | undefined) =>
  isImageOrVideo(siblingData) && siblingData?.overlayEnabled === true;

const hasActiveBackground = (siblingData: Record<string, unknown> | undefined) =>
  typeof siblingData?.type === "string" && siblingData.type !== "none";

export function backgroundField(): Field {
  return {
    name: "background",
    type: "group",
    label: "Background",
    admin: {
      description: "Optional custom background colour, image, or video for this section.",
      hideGutter: false,
    },
    fields: [
      {
        name: "type",
        type: "select",
        label: "Background type",
        defaultValue: "none",
        options: [
          { label: "Default / None", value: "none" },
          { label: "Theme Colour", value: "theme" },
          { label: "Custom Colour", value: "custom" },
          { label: "Image", value: "image" },
          { label: "Video", value: "video" },
        ],
      },
      {
        name: "themeColor",
        type: "text",
        label: "Theme colour",
        admin: {
          condition: (_, siblingData) => siblingData?.type === "theme",
          description: "Choose a colour defined in Site Settings > Appearance / Colour Scheme.",
          components: {
            Field: "@/components/admin/theme-color-select-field#ThemeColorSelectField",
          },
        },
      },
      {
        name: "customColor",
        type: "text",
        label: "Custom colour",
        validate: optionalHexValidate,
        admin: {
          condition: (_, siblingData) => siblingData?.type === "custom",
          placeholder: "#234b38",
          components: {
            Field: "@/components/admin/color-picker-field#ColorPickerField",
          },
        },
      },
      {
        name: "image",
        type: "upload",
        relationTo: "media",
        label: "Background image",
        admin: {
          condition: (_, siblingData) => isImage(siblingData),
        },
      },
      {
        name: "video",
        type: "relationship",
        relationTo: "videos",
        label: "Background video",
        filterOptions: { _status: { equals: "published" } },
        admin: {
          condition: (_, siblingData) => isVideo(siblingData),
          description: "Plays muted and looped without controls. Uses the poster image if unavailable or reduced motion is enabled.",
        },
      },
      {
        name: "posterImage",
        type: "upload",
        relationTo: "media",
        label: "Poster / fallback image",
        admin: {
          condition: (_, siblingData) => isVideo(siblingData),
          description: "Shown before playback or when the video is unavailable or reduced motion is preferred.",
        },
      },
      {
        type: "row",
        fields: [
          {
            name: "size",
            type: "select",
            label: "Background size",
            defaultValue: "cover",
            options: [
              { label: "Cover (fill section)", value: "cover" },
              { label: "Contain (fit inside)", value: "contain" },
              { label: "Auto (original size)", value: "auto" },
            ],
            admin: {
              width: "50%",
              condition: (_, siblingData) => isImage(siblingData),
            },
          },
          {
            name: "position",
            type: "select",
            label: "Background position",
            defaultValue: "center",
            options: [
              { label: "Center", value: "center" },
              { label: "Top", value: "top" },
              { label: "Bottom", value: "bottom" },
              { label: "Left", value: "left" },
              { label: "Right", value: "right" },
            ],
            admin: {
              width: "50%",
              condition: (_, siblingData) => isImageOrVideo(siblingData),
            },
          },
        ],
      },
      {
        type: "row",
        fields: [
          {
            name: "repeat",
            type: "select",
            label: "Background repeat",
            defaultValue: "no-repeat",
            options: [
              { label: "No repeat", value: "no-repeat" },
              { label: "Repeat", value: "repeat" },
              { label: "Repeat horizontally", value: "repeat-x" },
              { label: "Repeat vertically", value: "repeat-y" },
            ],
            admin: {
              width: "50%",
              condition: (_, siblingData) => isImage(siblingData),
            },
          },
          {
            name: "attachment",
            type: "select",
            label: "Scroll behaviour",
            defaultValue: "scroll",
            options: [
              { label: "Scroll with page", value: "scroll" },
              { label: "Fixed (subtle parallax)", value: "fixed" },
            ],
            admin: {
              width: "50%",
              condition: (_, siblingData) => isImage(siblingData),
            },
          },
        ],
      },
      {
        name: "overlayEnabled",
        type: "checkbox",
        label: "Enable readability overlay",
        defaultValue: false,
        admin: {
          condition: (_, siblingData) => isImageOrVideo(siblingData),
        },
      },
      {
        type: "row",
        fields: [
          {
            name: "overlayColor",
            type: "text",
            label: "Overlay colour",
            defaultValue: "#18392d",
            validate: optionalHexValidate,
            admin: {
              width: "50%",
              condition: (_, siblingData) => hasOverlay(siblingData),
              components: {
                Field: "@/components/admin/color-picker-field#ColorPickerField",
              },
            },
          },
          {
            name: "overlayOpacity",
            type: "number",
            label: "Overlay opacity (%)",
            min: 0,
            max: 100,
            defaultValue: 40,
            admin: {
              width: "50%",
              condition: (_, siblingData) => hasOverlay(siblingData),
            },
          },
        ],
      },
      {
        name: "gradientOverlay",
        enumName: "bg_grad_overlay",
        type: "select",
        label: "Gradient overlay",
        defaultValue: "none",
        options: [
          { label: "Solid overlay", value: "none" },
          { label: "Fade top to bottom", value: "top-to-bottom" },
          { label: "Fade bottom to top", value: "bottom-to-top" },
          { label: "Radial vignette", value: "radial" },
        ],
        admin: {
          condition: (_, siblingData) => hasOverlay(siblingData),
        },
      },
      {
        type: "row",
        fields: [
          {
            name: "textTone",
            type: "select",
            label: "Text treatment",
            defaultValue: "default",
            options: [
              { label: "Default", value: "default" },
              { label: "Light text (for dark backgrounds)", value: "light" },
              { label: "Dark text (for light backgrounds)", value: "dark" },
            ],
            admin: {
              width: "50%",
              condition: (_, siblingData) => hasActiveBackground(siblingData),
            },
          },
          {
            name: "textColor",
            type: "text",
            label: "Custom text colour (optional)",
            validate: optionalHexValidate,
            admin: {
              width: "50%",
              condition: (_, siblingData) => hasActiveBackground(siblingData),
              components: {
                Field: "@/components/admin/color-picker-field#ColorPickerField",
              },
            },
          },
        ],
      },
    ],
  };
}

import type { Field } from "payload";

export interface LayoutFieldOptions {
  direction?: boolean;
  mediaSide?: boolean;
  textAlign?: boolean;
  width?: boolean;
  padding?: boolean;
}

const DEFAULT_SELECT_ADMIN = {
  placeholder: "Default",
  isClearable: true,
} as const;

const PADDING_OPTIONS = [
  { label: "None", value: "none" },
  { label: "Small", value: "small" },
  { label: "Default", value: "default" },
  { label: "Large", value: "large" },
];

export function layoutField(options: LayoutFieldOptions): Field {
  const fields: Field[] = [];

  if (options.direction) {
    fields.push({
      name: "direction",
      type: "select",
      label: "Layout on large screens",
      admin: DEFAULT_SELECT_ADMIN,
      options: [
        { label: "Side by side", value: "side-by-side" },
        { label: "Stacked", value: "stacked" },
      ],
    });
  }

  if (options.mediaSide) {
    fields.push({
      name: "mediaSide",
      type: "select",
      label: "Image position",
      admin: DEFAULT_SELECT_ADMIN,
      options: [
        { label: "Left", value: "left" },
        { label: "Right", value: "right" },
      ],
    });
  }

  if (options.textAlign) {
    fields.push({
      name: "textAlign",
      type: "select",
      label: "Text alignment",
      admin: DEFAULT_SELECT_ADMIN,
      options: [
        { label: "Left", value: "left" },
        { label: "Center", value: "center" },
        { label: "Right", value: "right" },
      ],
    });
  }

  if (options.width) {
    fields.push({
      name: "width",
      type: "select",
      label: "Content width",
      admin: DEFAULT_SELECT_ADMIN,
      options: [
        { label: "Narrow", value: "narrow" },
        { label: "Default", value: "default" },
        { label: "Wide", value: "wide" },
      ],
    });
  }

  if (options.padding) {
    fields.push(
      {
        name: "paddingTop",
        type: "select",
        label: "Padding above",
        admin: DEFAULT_SELECT_ADMIN,
        options: PADDING_OPTIONS,
      },
      {
        name: "paddingBottom",
        type: "select",
        label: "Padding below",
        admin: DEFAULT_SELECT_ADMIN,
        options: PADDING_OPTIONS,
      },
    );
  }

  return {
    type: "collapsible",
    label: "Layout",
    admin: {
      initCollapsed: true,
      description: "Leave everything on Default to keep the standard look.",
    },
    fields: [
      {
        name: "layout",
        type: "group",
        label: false,
        fields,
      },
    ],
  };
}


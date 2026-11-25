import type { Field } from "payload";

export interface LayoutFieldOptions {
  direction?: boolean;
  mediaSide?: boolean;
  textAlign?: boolean;
  width?: boolean;
  padding?: boolean;
  headerLayout?: boolean;
  spacing?: boolean;
  columns?: boolean;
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

const GAP_OPTIONS = [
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

  if (options.headerLayout) {
    fields.push(
      {
        name: "headerDirection",
        type: "select",
        label: "Header layout direction",
        admin: DEFAULT_SELECT_ADMIN,
        options: [
          { label: "Column (stacked)", value: "column" },
          { label: "Row (side by side)", value: "row" },
          { label: "Responsive (row on desktop, stacked on mobile)", value: "responsive" },
        ],
      },
      {
        name: "justifyContent",
        type: "select",
        label: "Horizontal distribution",
        admin: DEFAULT_SELECT_ADMIN,
        options: [
          { label: "Start", value: "start" },
          { label: "Center", value: "center" },
          { label: "End", value: "end" },
          { label: "Space between", value: "between" },
          { label: "Space around", value: "around" },
          { label: "Space evenly", value: "evenly" },
        ],
      },
      {
        name: "alignItems",
        type: "select",
        label: "Vertical alignment",
        admin: DEFAULT_SELECT_ADMIN,
        options: [
          { label: "Start (top)", value: "start" },
          { label: "Center (middle)", value: "center" },
          { label: "End (bottom)", value: "end" },
          { label: "Stretch", value: "stretch" },
        ],
      },
    );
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

  if (options.columns) {
    fields.push({
      name: "columns",
      type: "select",
      label: "Columns on desktop",
      admin: DEFAULT_SELECT_ADMIN,
      options: [
        { label: "1 column", value: "1" },
        { label: "2 columns", value: "2" },
        { label: "3 columns", value: "3" },
        { label: "4 columns", value: "4" },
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
        { label: "Full width", value: "full" },
      ],
    });
  }

  if (options.spacing) {
    fields.push(
      {
        name: "gap",
        type: "select",
        label: "Gap between items",
        admin: DEFAULT_SELECT_ADMIN,
        options: GAP_OPTIONS,
      },
      {
        name: "headerSpacing",
        type: "select",
        label: "Space below header",
        admin: DEFAULT_SELECT_ADMIN,
        options: GAP_OPTIONS,
      },
    );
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

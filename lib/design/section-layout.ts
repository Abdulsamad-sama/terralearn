export type DefaultPaddingToken = "hero" | "standard" | "compact";
export type PaddingChoice = "none" | "small" | "default" | "large";
export type WidthChoice = "narrow" | "default" | "wide";
export type TextAlignChoice = "left" | "center" | "right";
export type DirectionChoice = "side-by-side" | "stacked";
export type MediaSideChoice = "left" | "right";

export interface SectionLayoutConfig {
  direction?: DirectionChoice | string | null;
  mediaSide?: MediaSideChoice | string | null;
  textAlign?: TextAlignChoice | string | null;
  width?: WidthChoice | string | null;
  paddingTop?: PaddingChoice | string | null;
  paddingBottom?: PaddingChoice | string | null;
}

const DEFAULT_COMBINED_PADDING: Record<DefaultPaddingToken, string> = {
  hero: "py-16 md:py-24",
  standard: "py-12 md:py-16",
  compact: "py-10",
};

const PADDING_TOP_CLASSES: Record<DefaultPaddingToken, Record<PaddingChoice, string>> = {
  hero: {
    none: "pt-0",
    small: "pt-8 md:pt-12",
    default: "pt-16 md:pt-24",
    large: "pt-24 md:pt-40",
  },
  standard: {
    none: "pt-0",
    small: "pt-6 md:pt-8",
    default: "pt-12 md:pt-16",
    large: "pt-20 md:pt-24",
  },
  compact: {
    none: "pt-0",
    small: "pt-5",
    default: "pt-10",
    large: "pt-16",
  },
};

const PADDING_BOTTOM_CLASSES: Record<DefaultPaddingToken, Record<PaddingChoice, string>> = {
  hero: {
    none: "pb-0",
    small: "pb-8 md:pb-12",
    default: "pb-16 md:pb-24",
    large: "pb-24 md:pb-40",
  },
  standard: {
    none: "pb-0",
    small: "pb-6 md:pb-8",
    default: "pb-12 md:pb-16",
    large: "pb-20 md:pb-24",
  },
  compact: {
    none: "pb-0",
    small: "pb-5",
    default: "pb-10",
    large: "pb-16",
  },
};

const WIDTH_CLASSES: Record<WidthChoice, string> = {
  narrow: "max-w-3xl",
  default: "",
  wide: "max-w-6xl",
};

const TEXT_ALIGN_CLASSES: Record<TextAlignChoice, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

const FLEX_JUSTIFY_CLASSES: Record<TextAlignChoice, string> = {
  left: "justify-start",
  center: "justify-center",
  right: "justify-end",
};

const MAX_WIDTH_ALIGN_CLASSES: Record<TextAlignChoice, string> = {
  left: "",
  center: "mx-auto",
  right: "ml-auto",
};

const DIRECTION_GRID_CLASSES: Record<DirectionChoice, string> = {
  "side-by-side": "lg:grid-cols-2",
  stacked: "grid-cols-1",
};

function isPaddingChoice(value: unknown): value is PaddingChoice {
  return value === "none" || value === "small" || value === "default" || value === "large";
}

function isWidthChoice(value: unknown): value is WidthChoice {
  return value === "narrow" || value === "default" || value === "wide";
}

function isTextAlignChoice(value: unknown): value is TextAlignChoice {
  return value === "left" || value === "center" || value === "right";
}

function isDirectionChoice(value: unknown): value is DirectionChoice {
  return value === "side-by-side" || value === "stacked";
}

export function resolveSectionPadding(
  defaultPadding: DefaultPaddingToken,
  paddingTop?: string | null,
  paddingBottom?: string | null,
): string {
  const top: PaddingChoice = isPaddingChoice(paddingTop) ? paddingTop : "default";
  const bottom: PaddingChoice = isPaddingChoice(paddingBottom) ? paddingBottom : "default";

  if (top === "default" && bottom === "default") {
    return DEFAULT_COMBINED_PADDING[defaultPadding];
  }

  return `${PADDING_TOP_CLASSES[defaultPadding][top]} ${PADDING_BOTTOM_CLASSES[defaultPadding][bottom]}`;
}

export function resolveContainerWidth(width?: string | null): string {
  if (!isWidthChoice(width)) return WIDTH_CLASSES.default;
  return WIDTH_CLASSES[width];
}

export function resolveTextAlign(textAlign?: string | null): string {
  if (!isTextAlignChoice(textAlign)) return "";
  return TEXT_ALIGN_CLASSES[textAlign];
}

export function resolveFlexJustify(textAlign?: string | null): string {
  if (!isTextAlignChoice(textAlign)) return "";
  return FLEX_JUSTIFY_CLASSES[textAlign];
}

export function resolveMaxWidthAlign(textAlign?: string | null): string {
  if (!isTextAlignChoice(textAlign)) return "";
  return MAX_WIDTH_ALIGN_CLASSES[textAlign];
}

export function resolveGridDirection(direction?: string | null): string {
  if (!isDirectionChoice(direction)) return DIRECTION_GRID_CLASSES["side-by-side"];
  return DIRECTION_GRID_CLASSES[direction];
}


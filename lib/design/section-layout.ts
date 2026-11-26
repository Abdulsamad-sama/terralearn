export type DefaultPaddingToken = "hero" | "standard" | "compact";
export type PaddingChoice = "none" | "small" | "default" | "large";
export type WidthChoice = "narrow" | "default" | "wide" | "full";
export type TextAlignChoice = "left" | "center" | "right";
export type DirectionChoice = "side-by-side" | "stacked";
export type MediaSideChoice = "left" | "right";
export type HeaderDirectionChoice = "row" | "column" | "responsive";
export type JustifyContentChoice = "start" | "center" | "end" | "between" | "around" | "evenly";
export type AlignItemsChoice = "start" | "center" | "end" | "stretch";
export type GapChoice = "none" | "small" | "default" | "large";
export type ColumnsChoice = "1" | "2" | "3" | "4";

export interface SectionLayoutConfig {
  direction?: DirectionChoice | string | null;
  mediaSide?: MediaSideChoice | string | null;
  textAlign?: TextAlignChoice | string | null;
  width?: WidthChoice | string | null;
  paddingTop?: PaddingChoice | string | null;
  paddingBottom?: PaddingChoice | string | null;
  headerDirection?: HeaderDirectionChoice | string | null;
  justifyContent?: JustifyContentChoice | string | null;
  alignItems?: AlignItemsChoice | string | null;
  gap?: GapChoice | string | null;
  headerSpacing?: GapChoice | string | null;
  columns?: ColumnsChoice | string | null;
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
  full: "w-full max-w-none px-4 sm:px-6",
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

const HEADER_DIRECTION_CLASSES: Record<HeaderDirectionChoice, string> = {
  row: "flex flex-col md:flex-row",
  column: "flex flex-col",
  responsive: "flex flex-col md:flex-row",
};

const JUSTIFY_CONTENT_CLASSES: Record<JustifyContentChoice, string> = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
  between: "justify-between",
  around: "justify-around",
  evenly: "justify-evenly",
};

const ALIGN_ITEMS_CLASSES: Record<AlignItemsChoice, string> = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  stretch: "items-stretch",
};

const GAP_CLASSES: Record<GapChoice, string> = {
  none: "gap-0",
  small: "gap-3",
  default: "",
  large: "gap-6 md:gap-10",
};

const HEADER_SPACING_CLASSES: Record<GapChoice, string> = {
  none: "space-y-0",
  small: "space-y-3",
  default: "",
  large: "space-y-6 md:space-y-10",
};

const COLUMNS_CLASSES: Record<ColumnsChoice, string> = {
  "1": "grid-cols-1",
  "2": "grid-cols-1 sm:grid-cols-2",
  "3": "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  "4": "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
};

function isPaddingChoice(value: unknown): value is PaddingChoice {
  return value === "none" || value === "small" || value === "default" || value === "large";
}

function isWidthChoice(value: unknown): value is WidthChoice {
  return value === "narrow" || value === "default" || value === "wide" || value === "full";
}

function isTextAlignChoice(value: unknown): value is TextAlignChoice {
  return value === "left" || value === "center" || value === "right";
}

function isDirectionChoice(value: unknown): value is DirectionChoice {
  return value === "side-by-side" || value === "stacked";
}

function isHeaderDirectionChoice(value: unknown): value is HeaderDirectionChoice {
  return value === "row" || value === "column" || value === "responsive";
}

function isJustifyContentChoice(value: unknown): value is JustifyContentChoice {
  return (
    value === "start" ||
    value === "center" ||
    value === "end" ||
    value === "between" ||
    value === "around" ||
    value === "evenly"
  );
}

function isAlignItemsChoice(value: unknown): value is AlignItemsChoice {
  return value === "start" || value === "center" || value === "end" || value === "stretch";
}

function isGapChoice(value: unknown): value is GapChoice {
  return value === "none" || value === "small" || value === "default" || value === "large";
}

function isColumnsChoice(value: unknown): value is ColumnsChoice {
  return value === "1" || value === "2" || value === "3" || value === "4";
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

export function resolveJustifyContent(justifyContent?: string | null): string {
  if (!isJustifyContentChoice(justifyContent)) return "";
  return JUSTIFY_CONTENT_CLASSES[justifyContent];
}

export function resolveAlignItems(alignItems?: string | null): string {
  if (!isAlignItemsChoice(alignItems)) return "";
  return ALIGN_ITEMS_CLASSES[alignItems];
}

export function resolveGap(gap?: string | null): string {
  if (!isGapChoice(gap)) return "";
  return GAP_CLASSES[gap];
}

export function resolveHeaderSpacing(spacing?: string | null): string {
  if (!isGapChoice(spacing)) return "";
  return HEADER_SPACING_CLASSES[spacing];
}

export function resolveColumnsGrid(columns?: string | null, fallback = ""): string {
  if (!isColumnsChoice(columns)) return fallback;
  return COLUMNS_CLASSES[columns];
}

export function resolveHeaderLayout(
  headerDirection?: string | null,
  justifyContent?: string | null,
  alignItems?: string | null,
): string {
  const hasAny =
    isHeaderDirectionChoice(headerDirection) ||
    isJustifyContentChoice(justifyContent) ||
    isAlignItemsChoice(alignItems);
  if (!hasAny) return "";

  const dirClass = isHeaderDirectionChoice(headerDirection)
    ? HEADER_DIRECTION_CLASSES[headerDirection]
    : HEADER_DIRECTION_CLASSES.column;
  const justifyClass = resolveJustifyContent(justifyContent);
  const alignClass = resolveAlignItems(alignItems);

  return [dirClass, justifyClass, alignClass].filter(Boolean).join(" ");
}

import { describe, expect, it } from "vitest";
import {
  resolveAlignItems,
  resolveColumnsGrid,
  resolveContainerWidth,
  resolveFlexJustify,
  resolveGap,
  resolveGridDirection,
  resolveHeaderLayout,
  resolveHeaderSpacing,
  resolveJustifyContent,
  resolveMaxWidthAlign,
  resolveSectionPadding,
  resolveTextAlign,
} from "./section-layout";

describe("resolveSectionPadding", () => {
  it("returns exact current classes when paddingTop and paddingBottom are null, undefined, default, or unknown", () => {
    expect(resolveSectionPadding("hero", undefined, undefined)).toBe("py-16 md:py-24");
    expect(resolveSectionPadding("hero", null, null)).toBe("py-16 md:py-24");
    expect(resolveSectionPadding("hero", "default", "default")).toBe("py-16 md:py-24");
    expect(resolveSectionPadding("hero", "unknown", "bogus")).toBe("py-16 md:py-24");

    expect(resolveSectionPadding("standard", undefined, undefined)).toBe("py-12 md:py-16");
    expect(resolveSectionPadding("standard", null, null)).toBe("py-12 md:py-16");
    expect(resolveSectionPadding("standard", "default", "default")).toBe("py-12 md:py-16");
    expect(resolveSectionPadding("standard", "invalid", undefined)).toBe("py-12 md:py-16");

    expect(resolveSectionPadding("compact", undefined, undefined)).toBe("py-10");
    expect(resolveSectionPadding("compact", null, null)).toBe("py-10");
    expect(resolveSectionPadding("compact", "default", "default")).toBe("py-10");
    expect(resolveSectionPadding("compact", "unknown", "unknown")).toBe("py-10");
  });

  it("maps every padding option for hero", () => {
    expect(resolveSectionPadding("hero", "none", "none")).toBe("pt-0 pb-0");
    expect(resolveSectionPadding("hero", "small", "small")).toBe("pt-8 md:pt-12 pb-8 md:pb-12");
    expect(resolveSectionPadding("hero", "large", "large")).toBe("pt-24 md:pt-40 pb-24 md:pb-40");
    expect(resolveSectionPadding("hero", "none", "default")).toBe("pt-0 pb-16 md:pb-24");
    expect(resolveSectionPadding("hero", "default", "large")).toBe("pt-16 md:pt-24 pb-24 md:pb-40");
  });

  it("maps every padding option for standard", () => {
    expect(resolveSectionPadding("standard", "none", "none")).toBe("pt-0 pb-0");
    expect(resolveSectionPadding("standard", "small", "small")).toBe("pt-6 md:pt-8 pb-6 md:pb-8");
    expect(resolveSectionPadding("standard", "large", "large")).toBe("pt-20 md:pt-24 pb-20 md:pb-24");
    expect(resolveSectionPadding("standard", "small", "default")).toBe("pt-6 md:pt-8 pb-12 md:pb-16");
    expect(resolveSectionPadding("standard", "default", "none")).toBe("pt-12 md:pt-16 pb-0");
  });

  it("maps every padding option for compact", () => {
    expect(resolveSectionPadding("compact", "none", "none")).toBe("pt-0 pb-0");
    expect(resolveSectionPadding("compact", "small", "small")).toBe("pt-5 pb-5");
    expect(resolveSectionPadding("compact", "large", "large")).toBe("pt-16 pb-16");
    expect(resolveSectionPadding("compact", "none", "default")).toBe("pt-0 pb-10");
    expect(resolveSectionPadding("compact", "default", "large")).toBe("pt-10 pb-16");
  });
});

describe("resolveContainerWidth", () => {
  it("maps narrow, default, wide, full, null, undefined, and unknown", () => {
    expect(resolveContainerWidth("narrow")).toBe("max-w-3xl");
    expect(resolveContainerWidth("default")).toBe("");
    expect(resolveContainerWidth("wide")).toBe("max-w-6xl");
    expect(resolveContainerWidth("full")).toBe("w-full max-w-none px-4 sm:px-6");
    expect(resolveContainerWidth(null)).toBe("");
    expect(resolveContainerWidth(undefined)).toBe("");
    expect(resolveContainerWidth("unknown")).toBe("");
  });
});

describe("resolveTextAlign", () => {
  it("maps left, center, right, null, undefined, and unknown", () => {
    expect(resolveTextAlign("left")).toBe("text-left");
    expect(resolveTextAlign("center")).toBe("text-center");
    expect(resolveTextAlign("right")).toBe("text-right");
    expect(resolveTextAlign(null)).toBe("");
    expect(resolveTextAlign(undefined)).toBe("");
    expect(resolveTextAlign("justify")).toBe("");
  });
});

describe("resolveFlexJustify", () => {
  it("maps left, center, right, null, undefined, and unknown", () => {
    expect(resolveFlexJustify("left")).toBe("justify-start");
    expect(resolveFlexJustify("center")).toBe("justify-center");
    expect(resolveFlexJustify("right")).toBe("justify-end");
    expect(resolveFlexJustify(null)).toBe("");
    expect(resolveFlexJustify(undefined)).toBe("");
    expect(resolveFlexJustify("unknown")).toBe("");
  });
});

describe("resolveMaxWidthAlign", () => {
  it("maps left, center, right, null, undefined, and unknown", () => {
    expect(resolveMaxWidthAlign("left")).toBe("");
    expect(resolveMaxWidthAlign("center")).toBe("mx-auto");
    expect(resolveMaxWidthAlign("right")).toBe("ml-auto");
    expect(resolveMaxWidthAlign(null)).toBe("");
    expect(resolveMaxWidthAlign(undefined)).toBe("");
    expect(resolveMaxWidthAlign("unknown")).toBe("");
  });
});

describe("resolveGridDirection", () => {
  it("maps side-by-side, stacked, null, undefined, and unknown", () => {
    expect(resolveGridDirection("side-by-side")).toBe("lg:grid-cols-2");
    expect(resolveGridDirection("stacked")).toBe("grid-cols-1");
    expect(resolveGridDirection(null)).toBe("lg:grid-cols-2");
    expect(resolveGridDirection(undefined)).toBe("lg:grid-cols-2");
    expect(resolveGridDirection("unknown")).toBe("lg:grid-cols-2");
  });
});

describe("resolveJustifyContent and resolveAlignItems", () => {
  it("maps justify-content options independently of text alignment", () => {
    expect(resolveJustifyContent("start")).toBe("justify-start");
    expect(resolveJustifyContent("center")).toBe("justify-center");
    expect(resolveJustifyContent("end")).toBe("justify-end");
    expect(resolveJustifyContent("between")).toBe("justify-between");
    expect(resolveJustifyContent("around")).toBe("justify-around");
    expect(resolveJustifyContent("evenly")).toBe("justify-evenly");
    expect(resolveJustifyContent(null)).toBe("");
    expect(resolveJustifyContent("invalid")).toBe("");
  });

  it("maps align-items options", () => {
    expect(resolveAlignItems("start")).toBe("items-start");
    expect(resolveAlignItems("center")).toBe("items-center");
    expect(resolveAlignItems("end")).toBe("items-end");
    expect(resolveAlignItems("stretch")).toBe("items-stretch");
    expect(resolveAlignItems(undefined)).toBe("");
    expect(resolveAlignItems("invalid")).toBe("");
  });
});

describe("resolveHeaderLayout", () => {
  it("returns empty string when all options are unset or invalid", () => {
    expect(resolveHeaderLayout(undefined, undefined, undefined)).toBe("");
    expect(resolveHeaderLayout(null, null, null)).toBe("");
    expect(resolveHeaderLayout("invalid", "bogus", "nope")).toBe("");
  });

  it("supports horizontal (auto-stacking on mobile), vertical, and legacy responsive arrangements with space-between", () => {
    expect(resolveHeaderLayout("row", "between", "center")).toBe("flex flex-col md:flex-row justify-between items-center");
    expect(resolveHeaderLayout("column", "start", "stretch")).toBe("flex flex-col justify-start items-stretch");
    expect(resolveHeaderLayout("responsive", "between", "end")).toBe("flex flex-col md:flex-row justify-between items-end");
  });
});

describe("resolveGap, resolveHeaderSpacing, and resolveColumnsGrid", () => {
  it("maps gap and header spacing tokens", () => {
    expect(resolveGap("none")).toBe("gap-0");
    expect(resolveGap("small")).toBe("gap-3");
    expect(resolveGap("default")).toBe("");
    expect(resolveGap("large")).toBe("gap-6 md:gap-10");
    expect(resolveGap("unknown")).toBe("");

    expect(resolveHeaderSpacing("none")).toBe("space-y-0");
    expect(resolveHeaderSpacing("small")).toBe("space-y-3");
    expect(resolveHeaderSpacing("default")).toBe("");
    expect(resolveHeaderSpacing("large")).toBe("space-y-6 md:space-y-10");
  });

  it("maps responsive column counts and falls back when unset", () => {
    expect(resolveColumnsGrid("1", "sm:grid-cols-2")).toBe("grid-cols-1");
    expect(resolveColumnsGrid("2", "sm:grid-cols-2")).toBe("grid-cols-1 sm:grid-cols-2");
    expect(resolveColumnsGrid("3", "sm:grid-cols-2")).toBe("grid-cols-1 sm:grid-cols-2 lg:grid-cols-3");
    expect(resolveColumnsGrid("4", "sm:grid-cols-2")).toBe("grid-cols-1 sm:grid-cols-2 lg:grid-cols-4");
    expect(resolveColumnsGrid(null, "sm:grid-cols-2 lg:grid-cols-3")).toBe("sm:grid-cols-2 lg:grid-cols-3");
    expect(resolveColumnsGrid("99", "sm:grid-cols-2 lg:grid-cols-3")).toBe("sm:grid-cols-2 lg:grid-cols-3");
  });
});


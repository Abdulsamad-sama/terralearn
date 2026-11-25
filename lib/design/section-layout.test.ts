import { describe, expect, it } from "vitest";
import {
  resolveContainerWidth,
  resolveFlexJustify,
  resolveGridDirection,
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
  it("maps narrow, default, wide, null, undefined, and unknown", () => {
    expect(resolveContainerWidth("narrow")).toBe("max-w-3xl");
    expect(resolveContainerWidth("default")).toBe("");
    expect(resolveContainerWidth("wide")).toBe("max-w-6xl");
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


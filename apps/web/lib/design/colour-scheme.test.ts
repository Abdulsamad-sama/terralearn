import { describe, expect, it } from "vitest";
import {
  buildColourSchemeCssVars,
  DEFAULT_COLOUR_SCHEME,
  isValidHexColor,
  listThemeColourOptions,
  normalizeHexColor,
  resolveColourScheme,
  resolveThemeColourHex,
} from "@/lib/design/colour-scheme";

describe("colour-scheme", () => {
  it("validates and normalizes HEX colours safely", () => {
    expect(isValidHexColor("#234B38")).toBe(true);
    expect(isValidHexColor("#fff")).toBe(true);
    expect(isValidHexColor("#18392d80")).toBe(true);
    expect(isValidHexColor("red")).toBe(false);
    expect(isValidHexColor("expression(alert(1))")).toBe(false);
    expect(isValidHexColor("#12345")).toBe(false);

    expect(normalizeHexColor("  #234B38 ")).toBe("#234b38");
    expect(normalizeHexColor("javascript:alert(1)")).toBeNull();
  });

  it("returns default colour values when Site Settings has no colourScheme", () => {
    const scheme = resolveColourScheme(undefined);
    expect(scheme.primary.hex).toBe("#234b38");
    expect(scheme.secondary.hex).toBe("#d5e56c");
    expect(scheme.accent.hex).toBe("#d47750");
    expect(scheme.background.hex).toBe("#f7f6ef");
    expect(scheme.surface.hex).toBe("#ffffff");
    expect(scheme.darkBackground.hex).toBe("#18392d");
    expect(scheme.lightBackground.hex).toBe("#e9eadb");
    expect(scheme.customColors).toEqual([]);
  });

  it("supports custom colour creation and updates while rejecting invalid HEX values", () => {
    const created = resolveColourScheme({
      primary: { name: "Brand Green", hex: "#1b4332", description: "Updated primary" },
      accent: { name: "Accent", hex: "not-a-hex" },
      customColors: [
        { id: "c1", name: "Ocean Blue", hex: "#1d4ed8", description: "Water stories" },
        { id: "c2", name: "Bad Color", hex: "rgb(0,0,0)" },
      ],
    });

    expect(created.primary).toEqual({
      name: "Brand Green",
      hex: "#1b4332",
      description: "Updated primary",
    });
    // Invalid built-in HEX falls back to default
    expect(created.accent.hex).toBe(DEFAULT_COLOUR_SCHEME.accent.hex);
    // Valid custom colour is preserved, invalid custom colour is ignored
    expect(created.customColors).toEqual([
      { key: "custom-c1", name: "Ocean Blue", hex: "#1d4ed8", description: "Water stories" },
    ]);

    // Updating custom colour
    const updated = resolveColourScheme({
      customColors: [{ id: "c1", name: "Ocean Blue", hex: "#0284c7", description: "Updated" }],
    });
    expect(resolveThemeColourHex("custom-c1", updated)).toBe("#0284c7");
    expect(resolveThemeColourHex("Ocean Blue", updated)).toBe("#0284c7");
  });

  it("returns null for missing or deleted theme colour references", () => {
    expect(resolveThemeColourHex("deleted-custom", DEFAULT_COLOUR_SCHEME)).toBeNull();
    expect(resolveThemeColourHex("", DEFAULT_COLOUR_SCHEME)).toBeNull();
    expect(resolveThemeColourHex(null, DEFAULT_COLOUR_SCHEME)).toBeNull();
  });

  it("lists all built-in and custom theme colour options and generates CSS vars", () => {
    const scheme = resolveColourScheme({
      customColors: [{ key: "custom-sun", name: "Sun", hex: "#f59e0b" }],
    });

    const options = listThemeColourOptions(scheme);
    expect(options.map((o) => o.key)).toEqual([
      "primary",
      "secondary",
      "accent",
      "background",
      "surface",
      "darkBackground",
      "lightBackground",
      "custom-sun",
    ]);

    const vars = buildColourSchemeCssVars(scheme) as Record<string, string>;
    expect(vars["--tl-color-primary"]).toBe("#234b38");
    expect(vars["--tl-color-custom-sun"]).toBe("#f59e0b");
  });
});


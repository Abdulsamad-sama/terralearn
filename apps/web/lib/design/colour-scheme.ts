import type { CSSProperties } from "react";

export type BuiltInColourKey =
  | "primary"
  | "secondary"
  | "accent"
  | "background"
  | "surface"
  | "darkBackground"
  | "lightBackground";

export interface ColourToken {
  name: string;
  hex: string;
  description?: string | null;
}

export interface CustomColourToken extends ColourToken {
  key: string;
}

export interface ColourScheme {
  primary: ColourToken;
  secondary: ColourToken;
  accent: ColourToken;
  background: ColourToken;
  surface: ColourToken;
  darkBackground: ColourToken;
  lightBackground: ColourToken;
  customColors: CustomColourToken[];
}

export interface ThemeColourOption {
  key: string;
  label: string;
  hex: string;
  description?: string | null;
  isCustom?: boolean;
}

export const BUILT_IN_COLOUR_KEYS: readonly BuiltInColourKey[] = [
  "primary",
  "secondary",
  "accent",
  "background",
  "surface",
  "darkBackground",
  "lightBackground",
] as const;

export const DEFAULT_COLOUR_SCHEME: ColourScheme = {
  primary: {
    name: "Primary",
    hex: "#234b38",
    description: "Brand forest green",
  },
  secondary: {
    name: "Secondary",
    hex: "#d5e56c",
    description: "Brand lime",
  },
  accent: {
    name: "Accent",
    hex: "#d47750",
    description: "Warm terracotta accent",
  },
  background: {
    name: "Background",
    hex: "#f7f6ef",
    description: "Warm paper page background",
  },
  surface: {
    name: "Surface",
    hex: "#ffffff",
    description: "Card and elevated surface",
  },
  darkBackground: {
    name: "Dark Background",
    hex: "#18392d",
    description: "Deep forest ink background",
  },
  lightBackground: {
    name: "Light Background",
    hex: "#e9eadb",
    description: "Soft sage tinted background",
  },
  customColors: [],
};

const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

/**
 * Validates that a value is a safe CSS HEX colour (#RGB, #RRGGBB, or #RRGGBBAA).
 */
export function isValidHexColor(value: unknown): value is string {
  return typeof value === "string" && HEX_COLOR_RE.test(value.trim());
}

/**
 * Returns a trimmed, lowercase HEX colour string if valid, or null otherwise.
 * Prevents arbitrary CSS injection.
 */
export function normalizeHexColor(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!HEX_COLOR_RE.test(trimmed)) return null;
  return trimmed.toLowerCase();
}

function slugifyColourKey(name: string, index: number): string {
  const slug = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `custom-${slug || index + 1}`;
}

function resolveBuiltInToken(
  raw: unknown,
  fallback: ColourToken,
): ColourToken {
  if (typeof raw !== "object" || raw === null) return fallback;
  const record = raw as Record<string, unknown>;
  const name =
    typeof record.name === "string" && record.name.trim()
      ? record.name.trim()
      : fallback.name;
  const hex = normalizeHexColor(record.hex) ?? fallback.hex;
  const description =
    typeof record.description === "string" && record.description.trim()
      ? record.description.trim()
      : fallback.description;
  return { name, hex, description };
}

/**
 * Resolves raw CMS Site Settings `colourScheme` data into a validated ColourScheme
 * with defaults for any missing or invalid fields.
 */
export function resolveColourScheme(raw: unknown): ColourScheme {
  if (typeof raw !== "object" || raw === null) {
    return DEFAULT_COLOUR_SCHEME;
  }
  const record = raw as Record<string, unknown>;

  const rawCustom = Array.isArray(record.customColors) ? record.customColors : [];
  const usedKeys = new Set<string>(BUILT_IN_COLOUR_KEYS);
  const customColors: CustomColourToken[] = [];

  rawCustom.forEach((item, index) => {
    if (typeof item !== "object" || item === null) return;
    const entry = item as Record<string, unknown>;
    const name =
      typeof entry.name === "string" ? entry.name.trim() : "";
    const hex = normalizeHexColor(entry.hex);
    if (!name || !hex) return;

    const rawKey =
      typeof entry.key === "string" && entry.key.trim()
        ? entry.key.trim()
        : typeof entry.id === "string" && entry.id.trim()
          ? `custom-${entry.id.trim()}`
          : slugifyColourKey(name, index);

    let key = rawKey;
    let suffix = 2;
    while (usedKeys.has(key)) {
      key = `${rawKey}-${suffix}`;
      suffix += 1;
    }
    usedKeys.add(key);

    customColors.push({
      key,
      name,
      hex,
      description:
        typeof entry.description === "string" && entry.description.trim()
          ? entry.description.trim()
          : null,
    });
  });

  return {
    primary: resolveBuiltInToken(record.primary, DEFAULT_COLOUR_SCHEME.primary),
    secondary: resolveBuiltInToken(record.secondary, DEFAULT_COLOUR_SCHEME.secondary),
    accent: resolveBuiltInToken(record.accent, DEFAULT_COLOUR_SCHEME.accent),
    background: resolveBuiltInToken(record.background, DEFAULT_COLOUR_SCHEME.background),
    surface: resolveBuiltInToken(record.surface, DEFAULT_COLOUR_SCHEME.surface),
    darkBackground: resolveBuiltInToken(
      record.darkBackground,
      DEFAULT_COLOUR_SCHEME.darkBackground,
    ),
    lightBackground: resolveBuiltInToken(
      record.lightBackground,
      DEFAULT_COLOUR_SCHEME.lightBackground,
    ),
    customColors,
  };
}

/**
 * Lists all available theme colour options from a ColourScheme for dropdowns and selectors.
 */
export function listThemeColourOptions(
  scheme: ColourScheme = DEFAULT_COLOUR_SCHEME,
): ThemeColourOption[] {
  const builtIn: ThemeColourOption[] = BUILT_IN_COLOUR_KEYS.map((key) => ({
    key,
    label: scheme[key].name,
    hex: scheme[key].hex,
    description: scheme[key].description,
    isCustom: false,
  }));

  const custom: ThemeColourOption[] = scheme.customColors.map((item) => ({
    key: item.key,
    label: item.name,
    hex: item.hex,
    description: item.description,
    isCustom: true,
  }));

  return [...builtIn, ...custom];
}

/**
 * Resolves a theme colour key (built-in key or custom key/name) to a validated HEX colour.
 * Returns null if the key is missing or references a deleted custom colour.
 */
export function resolveThemeColourHex(
  key: string | null | undefined,
  scheme: ColourScheme = DEFAULT_COLOUR_SCHEME,
): string | null {
  if (!key || typeof key !== "string") return null;
  const trimmed = key.trim();
  if (!trimmed) return null;

  if ((BUILT_IN_COLOUR_KEYS as readonly string[]).includes(trimmed)) {
    return normalizeHexColor(scheme[trimmed as BuiltInColourKey].hex);
  }

  const customMatch = scheme.customColors.find(
    (c) => c.key === trimmed || c.name.toLowerCase() === trimmed.toLowerCase(),
  );
  return customMatch ? normalizeHexColor(customMatch.hex) : null;
}

const CSS_VAR_NAMES: Record<BuiltInColourKey, string> = {
  primary: "--tl-color-primary",
  secondary: "--tl-color-secondary",
  accent: "--tl-color-accent",
  background: "--tl-color-background",
  surface: "--tl-color-surface",
  darkBackground: "--tl-color-dark-background",
  lightBackground: "--tl-color-light-background",
};

/**
 * Builds safe CSS custom property declarations from a validated ColourScheme.
 */
export function buildColourSchemeCssVars(
  scheme: ColourScheme = DEFAULT_COLOUR_SCHEME,
): CSSProperties {
  const vars: Record<string, string> = {};

  for (const key of BUILT_IN_COLOUR_KEYS) {
    const hex = normalizeHexColor(scheme[key].hex);
    if (hex) {
      vars[CSS_VAR_NAMES[key]] = hex;
    }
  }

  for (const custom of scheme.customColors) {
    const hex = normalizeHexColor(custom.hex);
    const safeKey = custom.key.replace(/[^a-z0-9-]/gi, "-").toLowerCase();
    if (hex && safeKey) {
      vars[`--tl-color-${safeKey}`] = hex;
    }
  }

  return vars as CSSProperties;
}


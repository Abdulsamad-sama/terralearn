import type { CSSProperties } from "react";
import { mediaSrc } from "@/lib/cms/media-url";
import {
  DEFAULT_COLOUR_SCHEME,
  normalizeHexColor,
  resolveThemeColourHex,
  type ColourScheme,
} from "@/lib/design/colour-scheme";
import type { Media, Video } from "@/payload-types";

export type BackgroundType = "none" | "theme" | "custom" | "image" | "video";
export type BackgroundSize = "cover" | "contain" | "auto";
export type BackgroundPosition = "center" | "top" | "bottom" | "left" | "right";
export type BackgroundRepeat = "no-repeat" | "repeat" | "repeat-x" | "repeat-y";
export type BackgroundAttachment = "scroll" | "fixed";
export type GradientOverlay = "none" | "top-to-bottom" | "bottom-to-top" | "radial";
export type TextTone = "default" | "light" | "dark";

export interface SectionBackgroundConfig {
  type?: BackgroundType | string | null;
  themeColor?: string | null;
  customColor?: string | null;
  image?: Media | number | null;
  video?: Video | number | null;
  posterImage?: Media | number | null;
  size?: BackgroundSize | string | null;
  position?: BackgroundPosition | string | null;
  repeat?: BackgroundRepeat | string | null;
  attachment?: BackgroundAttachment | string | null;
  overlayEnabled?: boolean | null;
  overlayColor?: string | null;
  overlayOpacity?: number | null;
  gradientOverlay?: GradientOverlay | string | null;
  textTone?: TextTone | string | null;
  textColor?: string | null;
}

export interface BackgroundVideoPlayback {
  kind: "youtube" | "direct";
  src: string;
  youtubeId?: string;
}

export interface ResolvedSectionBackground {
  /** True only when a non-"none" background or text treatment actually applies. */
  isActive: boolean;
  /** Whether the section needs relative/overflow-hidden stacking for media/overlay layers. */
  hasMediaLayer: boolean;
  /** Whether this background overrides the section's default tone class (e.g. bg-soft / bg-ink). */
  overridesDefaultTone: boolean;
  sectionClassName: string;
  sectionStyle?: CSSProperties;
  imageStyle?: CSSProperties;
  overlayStyle?: CSSProperties;
  videoPlayback: BackgroundVideoPlayback | null;
  posterUrl: string | null;
  positionClass: string;
}

const VALID_SIZES = new Set(["cover", "contain", "auto"]);
const VALID_POSITIONS = new Set(["center", "top", "bottom", "left", "right"]);
const VALID_REPEATS = new Set(["no-repeat", "repeat", "repeat-x", "repeat-y"]);
const VALID_ATTACHMENTS = new Set(["scroll", "fixed"]);

const OBJECT_POSITION_CLASS: Record<string, string> = {
  center: "object-center",
  top: "object-top",
  bottom: "object-bottom",
  left: "object-left",
  right: "object-right",
};

function resolvePopulatedMediaUrl(value: Media | number | null | undefined): string | null {
  if (typeof value !== "object" || value === null) return null;
  return mediaSrc(value.url) ?? null;
}

function resolvePopulatedVideo(value: Video | number | null | undefined): Video | null {
  if (typeof value !== "object" || value === null) return null;
  return value;
}

function resolveBackgroundVideoPlayback(video: Video | null): BackgroundVideoPlayback | null {
  if (!video) return null;
  if (video._status && video._status !== "published") return null;

  const sourceUrl = typeof video.sourceUrl === "string" ? video.sourceUrl.trim() : "";
  const providerId = typeof video.providerVideoId === "string" ? video.providerVideoId.trim() : "";

  if (sourceUrl.includes("mux.com") || sourceUrl.startsWith("mux:")) {
    if (!providerId) return null;
    return {
      kind: "direct",
      src: `https://stream.mux.com/${encodeURIComponent(providerId)}.m3u8`,
    };
  }

  if (sourceUrl && /\.(mp4|webm|ogg|m3u8)(\?.*)?$/i.test(sourceUrl)) {
    return { kind: "direct", src: sourceUrl };
  }

  if (providerId && /^[a-zA-Z0-9_-]{11}$/.test(providerId)) {
    const params = new URLSearchParams({
      autoplay: "1",
      mute: "1",
      loop: "1",
      playlist: providerId,
      controls: "0",
      playsinline: "1",
      rel: "0",
      modestbranding: "1",
    });
    return {
      kind: "youtube",
      src: `https://www.youtube-nocookie.com/embed/${providerId}?${params.toString()}`,
      youtubeId: providerId,
    };
  }

  return null;
}

function buildOverlayStyle(config: SectionBackgroundConfig): CSSProperties | undefined {
  if (!config.overlayEnabled) return undefined;

  const color = normalizeHexColor(config.overlayColor) ?? "#18392d";
  const rawOpacity =
    typeof config.overlayOpacity === "number" && Number.isFinite(config.overlayOpacity)
      ? Math.min(100, Math.max(0, config.overlayOpacity))
      : 40;
  const opacity = rawOpacity / 100;

  const gradient = config.gradientOverlay;
  if (gradient === "top-to-bottom") {
    return {
      backgroundImage: `linear-gradient(to bottom, ${color}, transparent)`,
      opacity,
    };
  }
  if (gradient === "bottom-to-top") {
    return {
      backgroundImage: `linear-gradient(to top, ${color}, transparent)`,
      opacity,
    };
  }
  if (gradient === "radial") {
    return {
      backgroundImage: `radial-gradient(circle at center, transparent 20%, ${color} 100%)`,
      opacity,
    };
  }

  return {
    backgroundColor: color,
    opacity,
  };
}

function buildTextTreatment(config: SectionBackgroundConfig): {
  textClass: string;
  textColor?: string;
} {
  const customText = normalizeHexColor(config.textColor);
  if (customText) {
    return { textClass: "", textColor: customText };
  }
  if (config.textTone === "light") return { textClass: "text-paper" };
  if (config.textTone === "dark") return { textClass: "text-ink" };
  return { textClass: "" };
}

/**
 * Resolves a section's background configuration against the global ColourScheme.
 * Guarantees backwards compatibility: when no background or type="none" is set,
 * `isActive` is false and existing styles are untouched.
 */
export function resolveSectionBackground(
  config: SectionBackgroundConfig | null | undefined,
  colourScheme: ColourScheme = DEFAULT_COLOUR_SCHEME,
): ResolvedSectionBackground {
  const empty: ResolvedSectionBackground = {
    isActive: false,
    hasMediaLayer: false,
    overridesDefaultTone: false,
    sectionClassName: "",
    videoPlayback: null,
    posterUrl: null,
    positionClass: "object-center",
  };

  if (!config || !config.type || config.type === "none") {
    return empty;
  }

  const { textClass, textColor } = buildTextTreatment(config);
  const position =
    typeof config.position === "string" && VALID_POSITIONS.has(config.position)
      ? config.position
      : "center";
  const positionClass = OBJECT_POSITION_CLASS[position] ?? "object-center";

  if (config.type === "theme") {
    const hex = resolveThemeColourHex(config.themeColor, colourScheme);
    if (!hex) {
      // Missing/deleted theme colour falls back gracefully to default section background
      return empty;
    }
    return {
      isActive: true,
      hasMediaLayer: false,
      overridesDefaultTone: true,
      sectionClassName: textClass,
      sectionStyle: {
        backgroundColor: hex,
        ...(textColor ? { color: textColor } : {}),
      },
      videoPlayback: null,
      posterUrl: null,
      positionClass,
    };
  }

  if (config.type === "custom") {
    const hex = normalizeHexColor(config.customColor);
    if (!hex) {
      return empty;
    }
    return {
      isActive: true,
      hasMediaLayer: false,
      overridesDefaultTone: true,
      sectionClassName: textClass,
      sectionStyle: {
        backgroundColor: hex,
        ...(textColor ? { color: textColor } : {}),
      },
      videoPlayback: null,
      posterUrl: null,
      positionClass,
    };
  }

  if (config.type === "image") {
    const imageUrl = resolvePopulatedMediaUrl(config.image);
    if (!imageUrl) {
      return empty;
    }
    const size =
      typeof config.size === "string" && VALID_SIZES.has(config.size)
        ? config.size
        : "cover";
    const repeat =
      typeof config.repeat === "string" && VALID_REPEATS.has(config.repeat)
        ? config.repeat
        : "no-repeat";
    const attachment =
      typeof config.attachment === "string" && VALID_ATTACHMENTS.has(config.attachment)
        ? config.attachment
        : "scroll";

    const overlayStyle = buildOverlayStyle(config);

    return {
      isActive: true,
      hasMediaLayer: true,
      overridesDefaultTone: true,
      sectionClassName: ["relative overflow-hidden", textClass].filter(Boolean).join(" "),
      sectionStyle: textColor ? { color: textColor } : undefined,
      imageStyle: {
        backgroundImage: `url("${encodeURI(imageUrl)}")`,
        backgroundSize: size,
        backgroundPosition: position,
        backgroundRepeat: repeat,
        backgroundAttachment: attachment,
      },
      overlayStyle,
      videoPlayback: null,
      posterUrl: null,
      positionClass,
    };
  }

  if (config.type === "video") {
    const video = resolvePopulatedVideo(config.video);
    const videoPlayback = resolveBackgroundVideoPlayback(video);
    const explicitPoster = resolvePopulatedMediaUrl(config.posterImage);
    const videoCover = video ? resolvePopulatedMediaUrl(video.cover) : null;
    const posterUrl = explicitPoster ?? videoCover;

    if (!videoPlayback && !posterUrl) {
      return empty;
    }

    const overlayStyle = buildOverlayStyle(config);

    return {
      isActive: true,
      hasMediaLayer: true,
      overridesDefaultTone: true,
      sectionClassName: ["relative overflow-hidden", textClass].filter(Boolean).join(" "),
      sectionStyle: textColor ? { color: textColor } : undefined,
      overlayStyle,
      videoPlayback,
      posterUrl,
      positionClass,
    };
  }

  return empty;
}


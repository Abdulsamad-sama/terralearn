import React from "react";
import { cn } from "@/lib/cn";

export type WaveDividerColour = "auto" | "paper" | "sky" | "teal" | "yellow" | "ink" | "mint";

const WAVE_FILL_CLASSES: Record<Exclude<WaveDividerColour, "auto">, string> = {
  paper: "fill-paper",
  sky: "fill-sky",
  teal: "fill-teal",
  yellow: "fill-yellow",
  ink: "fill-ink",
  mint: "fill-mint",
};

/**
 * Fixed-shape wave divider between sections.
 * The SVG path is fixed in code; editors choose placement, flip, and fill colour (or "auto").
 */
export function WaveDivider({
  position = "bottom",
  flip = false,
  colour = "auto",
  resolvedHex,
  className,
}: {
  position?: "top" | "bottom";
  flip?: boolean;
  colour?: WaveDividerColour | string | null;
  resolvedHex?: string | null;
  className?: string;
}) {
  const isNamed = Boolean(colour && colour !== "auto" && colour in WAVE_FILL_CLASSES);
  const fillClass = isNamed
    ? WAVE_FILL_CLASSES[colour as Exclude<WaveDividerColour, "auto">]
    : undefined;
  const fillStyle = !isNamed ? { fill: resolvedHex || "#fffdf7" } : undefined;

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute left-0 w-full h-10 sm:h-14 overflow-hidden z-10",
        position === "top" ? "-top-px" : "-bottom-px",
        flip && "rotate-180",
        className,
      )}
    >
      <svg
        viewBox="0 0 1440 110"
        preserveAspectRatio="none"
        style={fillStyle}
        className={cn("w-full h-full block", fillClass)}
      >
        <path d="M0,58 C190,128 365,10 570,52 C780,95 882,102 1068,47 C1230,0 1350,38 1440,57 L1440,110 L0,110 Z" />
      </svg>
    </div>
  );
}

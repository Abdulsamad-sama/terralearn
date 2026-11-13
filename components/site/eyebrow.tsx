import type { ReactNode, HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export interface EyebrowProps extends HTMLAttributes<HTMLSpanElement> {
  children: ReactNode;
  withDot?: boolean;
  tone?: "default" | "light" | "accent";
  className?: string;
}

/**
 * Eyebrow primitive with optional orange dot and accessible contrast.
 * Uses 11px text-label token (700 weight, 1.7px letter-spacing, uppercase).
 */
export function Eyebrow({
  children,
  withDot = false,
  tone = "default",
  className,
  ...props
}: EyebrowProps) {
  const toneClasses = {
    default: "text-muted-text",
    light: "text-light-on-dark",
    accent: "text-lime",
  }[tone];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-[9px] text-label uppercase",
        toneClasses,
        className
      )}
      {...props}
    >
      {withDot && (
        <span
          aria-hidden="true"
          className="inline-block size-[7px] shrink-0 rounded-full bg-orange"
        />
      )}
      <span>{children}</span>
    </span>
  );
}


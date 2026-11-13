import type { ReactNode, HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export interface SectionProps extends HTMLAttributes<HTMLElement> {
  children?: ReactNode;
  tone?: "paper" | "tint" | "soft" | "dark";
  width?: "site" | "narrow";
  size?: "default" | "compact" | "band";
  className?: string;
  as?: "section" | "div";
}

const toneStyles: Record<NonNullable<SectionProps["tone"]>, string> = {
  paper: "bg-paper text-ink",
  tint: "bg-tint-programs text-ink",
  soft: "bg-tint-newsletter text-ink",
  dark: "bg-green-dark text-paper",
};

const sizeStyles: Record<NonNullable<SectionProps["size"]>, string> = {
  default: "py-[73px] px-[22px] max-mid:py-[90px] max-mid:px-[6%] mid:py-[106px] mid:px-[7.5%]",
  compact: "py-[47px] px-[22px] max-mid:py-[60px] max-mid:px-[6%] mid:py-[76px] mid:px-[7.5%]",
  band: "py-[61px] px-[22px] mid:py-[77px] mid:px-[max(8%,calc((100vw-1120px)/2))]",
};

/**
 * Section primitive:
 * Encapsulates background tones, vertical padding scale, responsive margins, and content width.
 */
export function Section({
  children,
  tone = "paper",
  width = "site",
  size = "default",
  className,
  as: Component = "section",
  ...props
}: SectionProps) {
  return (
    <Component
      className={cn(toneStyles[tone], sizeStyles[size], className)}
      {...props}
    >
      <div className={cn("mx-auto w-full", width === "narrow" ? "max-w-[940px]" : "max-w-[1380px]")}>
        {children}
      </div>
    </Component>
  );
}


import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Eyebrow } from "./eyebrow";

export interface SectionHeadingProps {
  eyebrow?: ReactNode;
  withDot?: boolean;
  title: ReactNode;
  aside?: ReactNode;
  className?: string;
  tone?: "default" | "light";
}

/**
 * SectionHeading primitive:
 * Eyebrow + serif heading with <em> accent + optional aside aligned bottom-right.
 * Stacks at <=680px.
 */
export function SectionHeading({
  eyebrow,
  withDot = false,
  title,
  aside,
  className,
  tone = "default",
}: SectionHeadingProps) {
  const isLight = tone === "light";
  return (
    <div
      className={cn(
        "mb-[30px] flex flex-col gap-5 mid:mb-[43px] mid:flex-row mid:items-end mid:justify-between",
        className
      )}
    >
      <div>
        {eyebrow && (
          typeof eyebrow === "string" ? (
            <Eyebrow withDot={withDot} tone={isLight ? "light" : "default"}>
              {eyebrow}
            </Eyebrow>
          ) : (
            eyebrow
          )
        )}
        <h2
          className={cn(
            "mt-[17px] text-display font-serif font-normal",
            isLight
              ? "text-paper [&_em]:font-normal [&_em]:not-italic [&_em]:text-lime"
              : "text-ink [&_em]:font-normal [&_em]:not-italic [&_em]:text-heading-accent"
          )}
        >
          {title}
        </h2>
      </div>
      {aside && (
        <div className="max-w-[340px] pb-1 text-body text-muted-text max-compact:mt-3">
          {aside}
        </div>
      )}
    </div>
  );
}


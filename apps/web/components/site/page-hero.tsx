import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Eyebrow } from "./eyebrow";

export interface PageHeroProps {
  eyebrow?: ReactNode;
  withDot?: boolean;
  title: ReactNode;
  intro?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

/**
 * Inner-page hero primitive:
 * - Padding: 98px 8% 85px (7% at <=900px, 67px 24px 54px at <=680px)
 * - Min-height: 390px (0 at <=680px)
 * - Max-width: 1200px; H1 max-width: 840px
 * - Title size: clamp(54px, 7vw, 82px) / 58px at <=680px
 */
export function PageHero({
  eyebrow,
  withDot = false,
  title,
  intro,
  actions,
  className,
}: PageHeroProps) {
  return (
    <section
      className={cn(
        "mx-auto w-full max-w-[1200px] px-[22px] py-[67px] pb-[54px] max-mid:px-[7%] max-mid:py-[85px] mid:min-h-[390px] mid:px-[8%] mid:py-[98px] mid:pb-[85px]",
        className
      )}
    >
      {eyebrow && (
        <div>
          {typeof eyebrow === "string" ? (
            <Eyebrow withDot={withDot}>{eyebrow}</Eyebrow>
          ) : (
            eyebrow
          )}
        </div>
      )}
      <h1 className="mt-[25px] max-w-[840px] text-page-title font-serif font-normal text-ink [&_em]:font-normal [&_em]:not-italic [&_em]:text-heading-accent">
        {title}
      </h1>
      {intro && (
        <p className="mt-4 max-w-[570px] text-lead text-muted-text">
          {intro}
        </p>
      )}
      {actions && (
        <div className="mt-7 flex flex-wrap items-center gap-[26px]">
          {actions}
        </div>
      )}
    </section>
  );
}


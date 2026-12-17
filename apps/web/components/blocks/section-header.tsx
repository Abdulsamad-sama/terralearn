"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button-variants";
import { safePageLink } from "@/components/payload/blocks/validation";
import { cn } from "@/lib/cn";
import {
  resolveGap,
  resolveHeaderLayout,
  resolveTextAlign,
  type SectionLayoutConfig,
} from "@/lib/design/section-layout";

export interface SectionHeaderLink {
  label?: string | null;
  url?: string | null;
}

export function SectionHeader({
  title,
  description,
  cta,
  layout,
  titleClassName = "text-2xl sm:text-3xl font-bold text-ink break-words",
}: {
  title: ReactNode;
  description?: ReactNode;
  cta?: SectionHeaderLink | null;
  layout?: SectionLayoutConfig | null;
  titleClassName?: string;
}) {
  const hasCta = Boolean(cta?.label && cta?.url && safePageLink(cta.url) === true);
  const headerLayoutClass = resolveHeaderLayout(
    layout?.headerDirection,
    layout?.justifyContent,
    layout?.alignItems,
  );
  const gapClass = resolveGap(layout?.gap) || (headerLayoutClass ? "gap-4" : "");
  const textAlignClass = resolveTextAlign(layout?.textAlign);

  if (!description && !hasCta && !headerLayoutClass) {
    return <h2 className={cn(titleClassName, textAlignClass)}>{title}</h2>;
  }

  return (
    <div className={cn(headerLayoutClass || "space-y-2", gapClass, textAlignClass)}>
      <h2 className={titleClassName}>{title}</h2>
      {description ? <p className="max-w-2xl text-muted">{description}</p> : null}
      {hasCta && cta?.url && cta?.label ? (
        <div className="shrink-0">
          {cta.url.startsWith("https://") || cta.url.startsWith("mailto:") ? (
            <a
              href={cta.url}
              target={cta.url.startsWith("https://") ? "_blank" : undefined}
              rel={cta.url.startsWith("https://") ? "noopener noreferrer" : undefined}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              {cta.label}
            </a>
          ) : (
            <Link href={cta.url} className={buttonVariants({ variant: "outline", size: "sm" })}>
              {cta.label}
            </Link>
          )}
        </div>
      ) : null}
    </div>
  );
}


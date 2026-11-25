import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/cn";
import {
  resolveContainerWidth,
  resolveHeaderSpacing,
  resolveSectionPadding,
  resolveTextAlign,
  type DefaultPaddingToken,
  type SectionLayoutConfig,
} from "@/lib/design/section-layout";

export type SectionTone = "none" | "soft" | "ink";

const TONE_CLASSES: Record<SectionTone, string> = {
  none: "",
  soft: "bg-soft",
  ink: "bg-ink text-paper",
};

export function SectionShell({
  layout,
  defaultPadding,
  tone = "none",
  containerClassName,
  children,
}: {
  layout?: SectionLayoutConfig | null;
  defaultPadding: DefaultPaddingToken;
  tone?: SectionTone;
  containerClassName?: string;
  children: ReactNode;
}) {
  const paddingClass = resolveSectionPadding(
    defaultPadding,
    layout?.paddingTop,
    layout?.paddingBottom,
  );
  const widthClass = resolveContainerWidth(layout?.width);
  const alignClass = resolveTextAlign(layout?.textAlign);
  const headerSpacingClass = resolveHeaderSpacing(layout?.headerSpacing);

  return (
    <section className={cn(TONE_CLASSES[tone], paddingClass)}>
      <Container className={cn(containerClassName, widthClass, alignClass, headerSpacingClass)}>
        {children}
      </Container>
    </section>
  );
}

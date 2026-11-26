import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";
import { SectionBackgroundLayer } from "@/components/blocks/section-background";
import { cn } from "@/lib/cn";
import type { ColourScheme } from "@/lib/design/colour-scheme";
import {
  resolveSectionBackground,
  type SectionBackgroundConfig,
} from "@/lib/design/section-background";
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
  background,
  colourScheme,
  defaultPadding,
  tone = "none",
  containerClassName,
  children,
}: {
  layout?: SectionLayoutConfig | null;
  background?: SectionBackgroundConfig | null;
  colourScheme?: ColourScheme | null;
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

  const bg = resolveSectionBackground(background, colourScheme ?? undefined);

  return (
    <section
      className={cn(
        bg.overridesDefaultTone ? undefined : TONE_CLASSES[tone],
        paddingClass,
        bg.sectionClassName,
      )}
      style={bg.sectionStyle}
    >
      {bg.hasMediaLayer ? <SectionBackgroundLayer resolved={bg} /> : null}
      <Container
        className={cn(
          containerClassName,
          widthClass,
          alignClass,
          headerSpacingClass,
          bg.hasMediaLayer ? "relative z-10" : undefined,
        )}
      >
        {children}
      </Container>
    </section>
  );
}

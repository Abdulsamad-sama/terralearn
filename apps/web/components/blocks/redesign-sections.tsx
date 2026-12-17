"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { SectionShell } from "@/components/blocks/section-shell";
import { SectionHeader } from "@/components/blocks/section-header";
import { WaveDivider } from "@/components/blocks/wave-divider";
import { InlineRichText, SafeLink, MediaImage, type RichTextData } from "@/components/blocks/section-presentation";
import { buttonVariants } from "@/components/ui/button-variants";
import { cn } from "@/lib/cn";
import {
  resolveColumnsGrid,
  resolveGap,
  resolveGridDirection,
  type SectionLayoutConfig,
} from "@/lib/design/section-layout";
import type { ColourScheme } from "@/lib/design/colour-scheme";
import type { SectionBackgroundConfig } from "@/lib/design/section-background";
import type { Media } from "@/payload-types";

export interface DividerConfig {
  position?: "none" | "top" | "bottom" | null;
  colour?: string | null;
  resolvedHex?: string | null;
  flip?: boolean | null;
}

export function WithWaveDivider({
  divider,
  children,
}: {
  divider?: DividerConfig | null;
  children: ReactNode;
}) {
  const pos = divider?.position;
  if (pos !== "top" && pos !== "bottom") {
    return <>{children}</>;
  }
  return (
    <div className="relative overflow-hidden">
      {children}
      <WaveDivider
        position={pos}
        colour={divider?.colour}
        resolvedHex={divider?.resolvedHex}
        flip={Boolean(divider?.flip)}
      />
    </div>
  );
}

const TONE_SURFACE_CLASSES: Record<string, string> = {
  sky: "bg-sky",
  yellow: "bg-tint-yellow",
  coral: "bg-tint-coral",
  green: "bg-tint-green",
  lilac: "bg-tint-lilac",
  paper: "bg-paper",
};

const STEP_BADGE_CLASSES: Record<string, string> = {
  sky: "bg-teal text-paper",
  yellow: "bg-yellow text-ink",
  coral: "bg-orange text-paper",
  green: "bg-mint text-ink",
  lilac: "bg-teal text-paper",
};

function EyebrowLabel({ text }: { text?: string | null }) {
  if (!text?.trim()) return null;
  return (
    <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-teal mb-2">
      {text}
    </p>
  );
}

export function MarqueeBlockView({
  separator = "✳",
  items = [],
  layout,
  background,
  colourScheme,
}: {
  separator?: string | null;
  items?: Array<{ text: string; id?: string | null }> | null;
  layout?: SectionLayoutConfig | null;
  background?: SectionBackgroundConfig | null;
  colourScheme?: ColourScheme | null;
}) {
  if (!items || items.length === 0) return null;
  const sep = separator?.trim() || "✳";

  return (
    <SectionShell
      background={background ?? { type: "custom", customColor: "#f6c94c" }}
      colourScheme={colourScheme}
      defaultPadding="compact"
      layout={{ ...layout, paddingTop: layout?.paddingTop ?? "small", paddingBottom: layout?.paddingBottom ?? "small" }}
      containerClassName="overflow-hidden"
    >
      <div className="flex items-center justify-start sm:justify-center gap-5 sm:gap-10 overflow-x-auto whitespace-nowrap text-sm sm:text-[15px] font-extrabold text-ink">
        {items.map((item, idx) => (
          <React.Fragment key={item.id ?? `${item.text}-${idx}`}>
            <span>{item.text}</span>
            {idx < items.length - 1 && (
              <span aria-hidden="true" className="text-lg font-bold text-teal">
                {sep}
              </span>
            )}
          </React.Fragment>
        ))}
      </div>
    </SectionShell>
  );
}

export function StepsGridBlockView({
  eyebrow,
  heading,
  headingRich,
  description,
  descriptionRich,
  cards = [],
  layout,
  background,
  colourScheme,
}: {
  eyebrow?: string | null;
  heading: string;
  headingRich?: RichTextData;
  description?: string | null;
  descriptionRich?: RichTextData;
  cards?: Array<{
    id?: string | null;
    number?: string | null;
    title: string;
    titleRich?: RichTextData;
    description: string;
    descriptionRich?: RichTextData;
    tone?: string | null;
    link?: { label?: string | null; url?: string | null } | null;
  }> | null;
  layout?: SectionLayoutConfig | null;
  background?: SectionBackgroundConfig | null;
  colourScheme?: ColourScheme | null;
}) {
  const gridCols = resolveColumnsGrid(layout?.columns ?? "3", "grid-cols-1 md:grid-cols-3");
  const gap = resolveGap(layout?.gap);

  return (
    <SectionShell background={background} colourScheme={colourScheme} defaultPadding="standard" layout={layout}>
      <EyebrowLabel text={eyebrow} />
      <SectionHeader
        title={<InlineRichText value={headingRich} fallback={heading} />}
        description={(description || descriptionRich) ? <InlineRichText value={descriptionRich} fallback={description} /> : undefined}
        layout={layout}
        titleClassName="font-serif text-3xl sm:text-5xl font-bold text-ink tracking-tight leading-[1.08]"
      />
      <div className={cn("grid", gridCols, gap)}>
        {(cards ?? []).map((card, idx) => {
          const tone = card.tone ?? "sky";
          const surfaceClass = TONE_SURFACE_CLASSES[tone] ?? "bg-sky";
          const badgeClass = STEP_BADGE_CLASSES[tone] ?? "bg-teal text-paper";
          const numberLabel = card.number?.trim() || String(idx + 1).padStart(2, "0");

          return (
            <article
              key={card.id ?? `${card.title}-${idx}`}
              className={cn("rounded-[25px] p-6 sm:p-7 flex flex-col justify-between", surfaceClass)}
            >
              <div>
                <span
                  className={cn(
                    "inline-grid place-items-center w-11 h-11 rounded-2xl font-black text-sm mb-6",
                    badgeClass,
                  )}
                >
                  {numberLabel}
                </span>
                <h3 className="font-serif text-2xl font-bold text-ink mb-2">
                  <InlineRichText value={card.titleRich} fallback={card.title} />
                </h3>
                <p className="text-muted text-[15px] leading-relaxed">
                  <InlineRichText value={card.descriptionRich} fallback={card.description} />
                </p>
              </div>
              {card.link?.label && card.link?.url && (
                <div className="mt-5">
                  <SafeLink
                    href={card.link.url}
                    label={`${card.link.label} ↗`}
                    className="text-xs font-extrabold text-teal hover:text-ink transition-colors"
                  />
                </div>
              )}
            </article>
          );
        })}
      </div>
    </SectionShell>
  );
}

const SUBJECT_SYMBOL_TONES: Record<string, string> = {
  paper: "bg-paper text-teal",
  yellow: "bg-yellow text-ink",
  orange: "bg-orange text-paper",
  mint: "bg-mint text-ink",
};

export function SubjectsListBlockView({
  eyebrow,
  heading,
  headingRich,
  description,
  descriptionRich,
  cta,
  items = [],
  layout,
  background,
  colourScheme,
}: {
  eyebrow?: string | null;
  heading: string;
  headingRich?: RichTextData;
  description?: string | null;
  descriptionRich?: RichTextData;
  cta?: { label?: string | null; url?: string | null } | null;
  items?: Array<{
    id?: string | null;
    symbol?: string | null;
    tone?: string | null;
    title: string;
    subtitle?: string | null;
    url?: string | null;
  }> | null;
  layout?: SectionLayoutConfig | null;
  background?: SectionBackgroundConfig | null;
  colourScheme?: ColourScheme | null;
}) {
  const gridDirection = resolveGridDirection(layout?.direction ?? "side-by-side");
  const gap = resolveGap(layout?.gap);

  return (
    <SectionShell background={background} colourScheme={colourScheme} defaultPadding="standard" layout={layout}>
      <div className={cn("grid items-center", gridDirection, gap)}>
        <div className="space-y-4">
          <EyebrowLabel text={eyebrow} />
          <h2 className="font-serif text-4xl sm:text-5xl font-bold tracking-tight text-ink leading-[1.08]">
            <InlineRichText value={headingRich} fallback={heading} />
          </h2>
          {Boolean(description || descriptionRich) ? (
            <p className="text-muted text-base leading-relaxed max-w-md">
              <InlineRichText value={descriptionRich} fallback={description} />
            </p>
          ) : null}
          {cta?.label && cta?.url && (
            <div className="pt-2">
              <SafeLink
                href={cta.url}
                label={`${cta.label} ↗`}
                className={buttonVariants({
                  variant: "default",
                  className: "rounded-full bg-teal text-paper hover:bg-ink px-5 py-3 font-bold text-sm",
                })}
              />
            </div>
          )}
        </div>

        <div className="border-t border-border-muted">
          {(items ?? []).map((item, idx) => {
            const symbolTone = SUBJECT_SYMBOL_TONES[item.tone ?? "paper"] ?? SUBJECT_SYMBOL_TONES.paper;
            const inner = (
              <div className="flex items-center gap-4 py-4 border-b border-border-muted group">
                <span
                  aria-hidden="true"
                  className={cn(
                    "grid place-items-center w-11 h-11 rounded-[14px] font-serif text-2xl shrink-0",
                    symbolTone,
                  )}
                >
                  {item.symbol || "+"}
                </span>
                <span className="flex-1 min-w-0">
                  <b className="block text-base font-bold text-ink group-hover:text-teal transition-colors">
                    {item.title}
                  </b>
                  {item.subtitle && (
                    <small className="block text-xs text-muted mt-0.5">{item.subtitle}</small>
                  )}
                </span>
                <span aria-hidden="true" className="text-teal font-bold text-sm">
                  ↗
                </span>
              </div>
            );

            if (item.url) {
              return (
                <Link key={item.id ?? `${item.title}-${idx}`} href={item.url} className="block">
                  {inner}
                </Link>
              );
            }
            return <div key={item.id ?? `${item.title}-${idx}`}>{inner}</div>;
          })}
        </div>
      </div>
    </SectionShell>
  );
}

export function MascotGridBlockView({
  eyebrow,
  heading,
  headingRich,
  description,
  descriptionRich,
  cards = [],
  layout,
  background,
  colourScheme,
}: {
  eyebrow?: string | null;
  heading: string;
  headingRich?: RichTextData;
  description?: string | null;
  descriptionRich?: RichTextData;
  cards?: Array<{
    id?: string | null;
    name: string;
    nameRich?: RichTextData;
    role: string;
    roleRich?: RichTextData;
    subject?: string | null;
    action?: string | null;
    tone?: string | null;
    image?: number | Media | null;
    mascotAsset?: string | null;
  }> | null;
  layout?: SectionLayoutConfig | null;
  background?: SectionBackgroundConfig | null;
  colourScheme?: ColourScheme | null;
}) {
  const gridCols = resolveColumnsGrid(layout?.columns ?? "4", "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5");
  const gap = resolveGap(layout?.gap);

  return (
    <SectionShell background={background} colourScheme={colourScheme} defaultPadding="standard" layout={layout}>
      <EyebrowLabel text={eyebrow} />
      <SectionHeader
        title={<InlineRichText value={headingRich} fallback={heading} />}
        description={(description || descriptionRich) ? <InlineRichText value={descriptionRich} fallback={description} /> : undefined}
        layout={layout}
        titleClassName="font-serif text-3xl sm:text-5xl font-bold text-ink tracking-tight leading-[1.08]"
      />
      <div className={cn("grid", gridCols, gap)}>
        {(cards ?? []).map((card, idx) => {
          const surfaceClass = TONE_SURFACE_CLASSES[card.tone ?? "sky"] ?? "bg-sky";
          return (
            <article
              key={card.id ?? `${card.name}-${idx}`}
              className={cn("rounded-[22px] overflow-hidden", surfaceClass)}
            >
              <div className="relative h-48 sm:h-56 overflow-hidden">
                {card.subject && (
                  <span className="absolute right-2.5 top-2.5 z-10 rounded-full bg-paper px-2.5 py-1 text-[10px] font-extrabold text-teal shadow-xs">
                    {card.subject}
                  </span>
                )}
                {card.image ? (
                  <MediaImage
                    value={card.image}
                    sizes="(max-width: 700px) 45vw, 220px"
                    className="w-full h-full object-contain object-bottom"
                  />
                ) : card.mascotAsset ? (
                  <Image
                    src={card.mascotAsset}
                    alt={`${card.name}, ${card.role}`}
                    fill
                    sizes="(max-width: 700px) 45vw, 220px"
                    className="object-contain object-bottom"
                  />
                ) : null}
              </div>
              <div className="px-3.5 pb-4 pt-3">
                <b className="block text-[17px] font-bold text-ink">
                  <InlineRichText value={card.nameRich} fallback={card.name} />
                </b>
                <span className="block text-xs text-muted leading-snug mt-0.5">
                  <InlineRichText value={card.roleRich} fallback={card.role} />
                </span>
                {card.action && (
                  <small className="block text-xs font-semibold text-teal mt-2">
                    Today: {card.action}
                  </small>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </SectionShell>
  );
}

export function PathwayCardsBlockView({
  eyebrow,
  heading,
  headingRich,
  description,
  descriptionRich,
  footnote,
  cards = [],
  layout,
  background,
  colourScheme,
}: {
  eyebrow?: string | null;
  heading: string;
  headingRich?: RichTextData;
  description?: string | null;
  descriptionRich?: RichTextData;
  footnote?: string | null;
  cards?: Array<{
    id?: string | null;
    title: string;
    titleRich?: RichTextData;
    description: string;
    descriptionRich?: RichTextData;
    ctaLabel?: string | null;
    url: string;
  }> | null;
  layout?: SectionLayoutConfig | null;
  background?: SectionBackgroundConfig | null;
  colourScheme?: ColourScheme | null;
}) {
  const gridCols = resolveColumnsGrid(layout?.columns ?? "4", "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4");
  const gap = resolveGap(layout?.gap);

  return (
    <SectionShell background={background} colourScheme={colourScheme} defaultPadding="standard" layout={layout}>
      <EyebrowLabel text={eyebrow} />
      <SectionHeader
        title={<InlineRichText value={headingRich} fallback={heading} />}
        description={(description || descriptionRich) ? <InlineRichText value={descriptionRich} fallback={description} /> : undefined}
        layout={layout}
        titleClassName="font-serif text-3xl sm:text-5xl font-bold text-ink tracking-tight leading-[1.08]"
      />
      <div className={cn("grid", gridCols, gap)}>
        {(cards ?? []).map((card, idx) => (
          <Link
            key={card.id ?? `${card.title}-${idx}`}
            href={card.url}
            className="group rounded-[19px] border border-ink/15 bg-paper p-5 transition-all hover:-translate-y-1 hover:shadow-md flex flex-col justify-between"
          >
            <div>
              <span className="block text-[17px] font-extrabold text-ink">
                <InlineRichText value={card.titleRich} fallback={card.title} />
              </span>
              <p className="text-[13px] text-muted mt-2 mb-4 min-h-[2.75rem] leading-relaxed">
                <InlineRichText value={card.descriptionRich} fallback={card.description} />
              </p>
            </div>
            <b className="text-xs font-extrabold text-teal group-hover:text-ink transition-colors">
              {card.ctaLabel || "Find your path"} <span aria-hidden="true">↗</span>
            </b>
          </Link>
        ))}
      </div>
      {footnote && (
        <p className="text-xs text-muted mt-4">{footnote}</p>
      )}
    </SectionShell>
  );
}

export function PricingCardsBlockView({
  eyebrow,
  heading,
  headingRich,
  description,
  descriptionRich,
  footnote,
  cards = [],
  layout,
  background,
  colourScheme,
}: {
  eyebrow?: string | null;
  heading?: string | null;
  headingRich?: RichTextData;
  description?: string | null;
  descriptionRich?: RichTextData;
  footnote?: string | null;
  cards?: Array<{
    id?: string | null;
    eyebrow?: string | null;
    title: string;
    titleRich?: RichTextData;
    description: string;
    descriptionRich?: RichTextData;
    priceLabel: string;
    priceSubtext?: string | null;
    features?: Array<{ text: string; id?: string | null }> | null;
    ctaLabel: string;
    ctaUrl: string;
    tone?: string | null;
  }> | null;
  layout?: SectionLayoutConfig | null;
  background?: SectionBackgroundConfig | null;
  colourScheme?: ColourScheme | null;
}) {
  const gridCols = resolveColumnsGrid(layout?.columns ?? "2", "grid-cols-1 md:grid-cols-2");
  const gap = resolveGap(layout?.gap);

  return (
    <SectionShell background={background} colourScheme={colourScheme} defaultPadding="standard" layout={layout}>
      {Boolean(heading || headingRich || eyebrow || description || descriptionRich) ? (
        <>
          <EyebrowLabel text={eyebrow} />
          <SectionHeader
            title={<InlineRichText value={headingRich} fallback={heading ?? ""} />}
            description={(description || descriptionRich) ? <InlineRichText value={descriptionRich} fallback={description} /> : undefined}
            layout={layout}
            titleClassName="font-serif text-3xl sm:text-5xl font-bold text-ink tracking-tight leading-[1.08]"
          />
        </>
      ) : null}
      <div className={cn("grid max-w-4xl mx-auto", gridCols, gap)}>
        {(cards ?? []).map((card, idx) => {
          const surfaceClass = TONE_SURFACE_CLASSES[card.tone ?? "paper"] ?? "bg-paper";
          return (
            <article
              key={card.id ?? `${card.title}-${idx}`}
              className={cn(
                "rounded-3xl border border-line p-6 sm:p-8 flex flex-col justify-between",
                surfaceClass,
              )}
            >
              <div>
                {card.eyebrow && (
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-teal mb-2">
                    {card.eyebrow}
                  </p>
                )}
                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-ink">
                  <InlineRichText value={card.titleRich} fallback={card.title} />
                </h3>
                <p className="text-sm text-muted mt-2 leading-relaxed">
                  <InlineRichText value={card.descriptionRich} fallback={card.description} />
                </p>

                <div className="my-6 py-4 border-y border-line flex items-baseline gap-2.5 flex-wrap">
                  <span className="text-3xl font-extrabold tracking-tight text-ink">{card.priceLabel}</span>
                  {card.priceSubtext && (
                    <span className="text-xs text-muted">{card.priceSubtext}</span>
                  )}
                </div>

                {card.features && card.features.length > 0 && (
                  <ul className="space-y-2.5 mb-7">
                    {card.features.map((feat, fIdx) => (
                      <li key={feat.id ?? `${feat.text}-${fIdx}`} className="flex items-start gap-2.5 text-sm text-muted">
                        <Check className="w-4 h-4 text-teal shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{feat.text}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <SafeLink
                href={card.ctaUrl}
                label={`${card.ctaLabel} ↗`}
                className={buttonVariants({
                  variant: "default",
                  className: "w-full justify-center rounded-full bg-teal text-paper hover:bg-ink py-3 font-bold text-sm",
                })}
              />
            </article>
          );
        })}
      </div>
      {footnote && (
        <p className="text-center text-xs text-muted mt-6">{footnote}</p>
      )}
    </SectionShell>
  );
}

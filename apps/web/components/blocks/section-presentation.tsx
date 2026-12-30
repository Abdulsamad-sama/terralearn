"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button-variants";
import { VideoPlayer } from "@/components/admin/video-player";
import { VideoCover } from "@/components/video/video-cover";
import { VideoDialog } from "@/components/video/video-dialog";
import { NewsletterForm } from "@/components/newsletter-form";
import { InquiryForm } from "@/components/inquiry-form";
import { WaitlistForm } from "@/components/waitlist-form";
import { safePageLink } from "@/components/payload/blocks/validation";
import { SectionShell } from "@/components/blocks/section-shell";
import { SectionHeader, type SectionHeaderLink } from "@/components/blocks/section-header";
import { ContentCarousel } from "@/components/ui/content-carousel";
import { populated } from "@/components/blocks/section-helpers";
export { populated };
import { cn } from "@/lib/cn";
import { mediaSrc } from "@/lib/cms/media-url";
import {
  resolveColumnsGrid,
  resolveFlexJustify,
  resolveGap,
  resolveGridDirection,
  resolveJustifyContent,
  resolveMaxWidthAlign,
  type SectionLayoutConfig,
} from "@/lib/design/section-layout";
import type { ColourScheme } from "@/lib/design/colour-scheme";
import type { SectionBackgroundConfig } from "@/lib/design/section-background";
import type {
  Announcement,
  Campaign,
  Course,
  Event,
  Faq,
  Logo,
  Media,
  Testimonial,
  Video,
} from "@/payload-types";

export type RecordValue = Record<string, unknown>;

export function isRecord(value: unknown): value is RecordValue {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export function childrenOf(value: unknown): unknown[] {
  return isRecord(value) && Array.isArray(value.children) ? value.children : [];
}

export type RichTextData = unknown;

const LEXICAL_TEXT_COLORS: Record<string, string> = {
  teal: "text-teal",
  yellow: "text-yellow",
  orange: "text-orange",
  ink: "text-ink",
  paper: "text-paper",
  muted: "text-muted",
};

const LEXICAL_TEXT_FONTS: Record<string, string> = {
  serif: "font-serif",
  sans: "font-sans",
};

const LEXICAL_TEXT_PRESETS: Record<string, string> = {
  accentWords: "font-serif italic text-teal",
};

export function renderRichTextNode(value: unknown, key: string): ReactNode {
  if (!isRecord(value)) return null;
  const nodeType = text(value.type);
  const children = childrenOf(value).map((child, index) => renderRichTextNode(child, `${key}-${index}`));

  if (nodeType === "text") {
    const format = typeof value.format === "number" ? value.format : 0;
    const state = isRecord(value.$) ? value.$ : undefined;
    const colorClass = state && typeof state.color === "string" ? LEXICAL_TEXT_COLORS[state.color] : undefined;
    const fontClass = state && typeof state.font === "string" ? LEXICAL_TEXT_FONTS[state.font] : undefined;
    const presetClass = state && typeof state.preset === "string" ? LEXICAL_TEXT_PRESETS[state.preset] : undefined;
    let node: ReactNode = text(value.text);
    if ((format & 1) !== 0) node = <strong>{node}</strong>;
    if ((format & 2) !== 0) node = <em>{node}</em>;
    if ((format & 8) !== 0) node = <span className="underline underline-offset-4">{node}</span>;
    const cls = cn(presetClass, colorClass, fontClass);
    return <span key={key} className={cls || undefined}>{node}</span>;
  }
  if (nodeType === "heading") {
    const tag = text(value.tag);
    if (tag === "h3") return <h3 key={key} className="mt-6 text-xl font-bold text-ink">{children}</h3>;
    if (tag === "h4") return <h4 key={key} className="mt-5 text-lg font-semibold text-ink">{children}</h4>;
    return <h2 key={key} className="mt-8 text-2xl font-bold text-ink">{children}</h2>;
  }
  if (nodeType === "paragraph") return <p key={key} className="mb-4 leading-relaxed text-muted">{children}</p>;
  if (nodeType === "quote") return <blockquote key={key} className="my-6 border-l-4 border-brand-accent pl-4 text-lg text-ink">{children}</blockquote>;
  if (nodeType === "list") {
    return value.listType === "number"
      ? <ol key={key} className="mb-4 list-decimal space-y-2 pl-6">{children}</ol>
      : <ul key={key} className="mb-4 list-disc space-y-2 pl-6">{children}</ul>;
  }
  if (nodeType === "listitem") return <li key={key} className="text-muted">{children}</li>;
  if (nodeType === "link" || nodeType === "autolink") {
    const fields = isRecord(value.fields) ? value.fields : {};
    const href = text(value.url) || text(fields.url);
    if (safePageLink(href) !== true) return <span key={key}>{children}</span>;
    return href.startsWith("https://") || href.startsWith("mailto:")
      ? <a key={key} href={href} target={href.startsWith("https://") ? "_blank" : undefined} rel={href.startsWith("https://") ? "noopener noreferrer" : undefined} className="text-green underline underline-offset-4">{children}</a>
      : <Link key={key} href={href} className="text-green underline underline-offset-4">{children}</Link>;
  }
  return children.length ? <span key={key}>{children}</span> : null;
}

export function RichText({ value }: { value: RichTextData }) {
  const root = isRecord(value) ? value.root : undefined;
  return <div className="prose max-w-none">{childrenOf(root).map((node, index) => renderRichTextNode(node, `rich-${index}`))}</div>;
}

function hasLexicalText(node: unknown): boolean {
  if (!isRecord(node)) return false;
  if (typeof node.text === "string" && node.text.trim().length > 0) return true;
  return childrenOf(node).some(hasLexicalText);
}

/**
 * Renders inline Lexical content (bold, italic, underline, font, colour, Accent words preset),
 * falling back to the plain-text string when no rich-text value is present.
 */
export function InlineRichText({
  value,
  fallback,
}: {
  value?: RichTextData;
  fallback?: string | null;
}) {
  const root = isRecord(value) ? value.root : undefined;
  if (!root || !hasLexicalText(root)) {
    return <>{fallback ?? ""}</>;
  }
  const paragraphs = childrenOf(root);
  return (
    <>
      {paragraphs.map((node, pIdx) => {
        const inlineChildren = isRecord(node)
          ? childrenOf(node).map((child, cIdx) => renderRichTextNode(child, `inline-${pIdx}-${cIdx}`))
          : renderRichTextNode(node, `inline-${pIdx}`);
        return (
          <span key={`p-${pIdx}`}>
            {inlineChildren}
            {pIdx < paragraphs.length - 1 ? <br /> : null}
          </span>
        );
      })}
    </>
  );
}

export function SafeLink({ href, label, className }: { href: string; label: string; className?: string }) {
  if (safePageLink(href) !== true) return null;
  return href.startsWith("https://") || href.startsWith("mailto:")
    ? <a href={href} target={href.startsWith("https://") ? "_blank" : undefined} rel={href.startsWith("https://") ? "noopener noreferrer" : undefined} className={className}>{label}</a>
    : <Link href={href} className={className}>{label}</Link>;
}

export function LinkButton({ link }: { link: { label: string; url: string } }) {
  return <SafeLink href={link.url} label={link.label} className={buttonVariants({ variant: "default", size: "lg" })} />;
}

export function MediaImage({
  value,
  sizes,
  className,
}: {
  value: number | Media | null | undefined;
  sizes: string;
  className: string;
}) {
  const [asyncMedia, setAsyncMedia] = useState<Media | null>(null);

  useEffect(() => {
    if (typeof value !== "number") return;
    let active = true;
    fetch(`/api/media/${value}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((doc) => {
        if (active && doc && typeof doc.url === "string") {
          setAsyncMedia(doc);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [value]);

  const image = populated(value) ?? (typeof value === "number" && asyncMedia?.id === value ? asyncMedia : null);
  const src = mediaSrc(image?.url);
  if (!src) return null;
  return <Image src={src} alt={image?.altText ?? ""} fill sizes={sizes} className={className} />;
}

export function HeroBlockView({
  eyebrow,
  heading,
  headingRich,
  subheading,
  subheadingRich,
  note,
  noteRich,
  primaryLink,
  secondaryLink,
  image,
  layout,
  background,
  colourScheme,
}: {
  eyebrow?: string | null;
  heading: string;
  headingRich?: RichTextData;
  subheading?: string | null;
  subheadingRich?: RichTextData;
  note?: string | null;
  noteRich?: RichTextData;
  primaryLink?: { label: string; url: string } | null;
  secondaryLink?: { label: string; url: string } | null;
  image?: number | Media | null;
  layout?: SectionLayoutConfig | null;
  background?: SectionBackgroundConfig | null;
  colourScheme?: ColourScheme | null;
}) {
  const hasImage = Boolean(populated(image)?.url || typeof image === "number");
  const isStacked = layout?.direction === "stacked";
  const imageOnLeft = !isStacked && layout?.mediaSide === "left";
  const hasNote = Boolean(note?.trim() || (isRecord(noteRich) && hasLexicalText(noteRich.root)));
  return (
    <SectionShell
      layout={layout}
      background={background}
      colourScheme={colourScheme}
      defaultPadding="hero"
      tone="soft"
      containerClassName={cn("grid items-center gap-10", resolveGridDirection(layout?.direction))}
    >
      <div className={cn("space-y-6", imageOnLeft ? "lg:order-2" : "")}>
        {eyebrow ? <p className="text-sm font-bold uppercase tracking-wide text-green">{eyebrow}</p> : null}
        <h1 className={cn("max-w-3xl font-serif text-4xl font-bold leading-tight text-ink md:text-6xl", resolveMaxWidthAlign(layout?.textAlign))}>
          <InlineRichText value={headingRich} fallback={heading} />
        </h1>
        {(subheading || subheadingRich) ? (
          <p className={cn("max-w-2xl text-lg leading-relaxed text-muted md:text-xl", resolveMaxWidthAlign(layout?.textAlign))}>
            <InlineRichText value={subheadingRich} fallback={subheading} />
          </p>
        ) : null}
        <div className={cn("flex flex-wrap gap-3", resolveFlexJustify(layout?.textAlign))}>
          {primaryLink?.url ? <LinkButton link={primaryLink} /> : null}
          {secondaryLink?.url ? (
            <SafeLink
              href={secondaryLink.url}
              label={secondaryLink.label}
              className={buttonVariants({ variant: "outline", size: "lg" })}
            />
          ) : null}
        </div>
        {hasNote ? (
          <p className="flex items-center gap-3 text-xs font-semibold text-muted pt-2">
            <span aria-hidden="true" className="inline-block w-7 h-0.5 rounded bg-orange" />
            <InlineRichText value={noteRich} fallback={note} />
          </p>
        ) : null}
      </div>
      {hasImage ? (
        <div className={cn("relative aspect-video overflow-hidden rounded-2xl bg-card", imageOnLeft ? "lg:order-1" : "")}>
          <MediaImage value={image} sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
        </div>
      ) : null}
    </SectionShell>
  );
}

export function RichTextBlockView({
  content,
  layout,
  background,
  colourScheme,
}: {
  content: RichTextData;
  layout?: SectionLayoutConfig | null;
  background?: SectionBackgroundConfig | null;
  colourScheme?: ColourScheme | null;
}) {
  return (
    <SectionShell
      layout={layout}
      background={background}
      colourScheme={colourScheme}
      defaultPadding="standard"
      containerClassName="max-w-3xl"
    >
      <RichText value={content} />
    </SectionShell>
  );
}

export function TextMediaBlockView({
  heading,
  content,
  image,
  imageSide,
  layout,
  background,
  colourScheme,
}: {
  heading: string;
  content: RichTextData;
  image?: number | Media | null;
  imageSide?: "left" | "right" | null;
  layout?: SectionLayoutConfig | null;
  background?: SectionBackgroundConfig | null;
  colourScheme?: ColourScheme | null;
}) {
  const hasImage = Boolean(populated(image)?.url || typeof image === "number");
  const imageNode = hasImage ? (
    <div className="relative aspect-video overflow-hidden rounded-2xl bg-soft">
      <MediaImage value={image} sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
    </div>
  ) : null;
  const copy = (
    <div className="space-y-5">
      <h2 className="text-3xl font-bold text-ink">{heading}</h2>
      <RichText value={content} />
    </div>
  );
  return (
    <SectionShell
      layout={layout}
      background={background}
      colourScheme={colourScheme}
      defaultPadding="standard"
      containerClassName={cn("grid items-center gap-8", resolveGridDirection(layout?.direction))}
    >
      {imageSide === "left" ? (
        <>
          {imageNode}
          {copy}
        </>
      ) : (
        <>
          {copy}
          {imageNode}
        </>
      )}
    </SectionShell>
  );
}

export function FeaturedVideoBlockView({
  video,
  layout,
  background,
  colourScheme,
}: {
  video: number | Video | null | undefined;
  layout?: SectionLayoutConfig | null;
  background?: SectionBackgroundConfig | null;
  colourScheme?: ColourScheme | null;
}) {
  const [asyncVideo, setAsyncVideo] = useState<Video | null>(null);

  useEffect(() => {
    if (typeof video !== "number") return;
    let active = true;
    fetch(`/api/videos/${video}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((doc) => {
        if (active && doc && doc._status === "published") {
          setAsyncVideo(doc);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [video]);

  const target = populated(video) ?? (typeof video === "number" && asyncVideo?.id === video ? asyncVideo : null);
  if (!target || target._status !== "published") return null;
  const cover = populated(target.cover);

  return (
    <SectionShell
      layout={layout}
      background={background}
      colourScheme={colourScheme}
      defaultPadding="standard"
      containerClassName="space-y-5"
    >
      <h2 className="text-3xl font-bold text-ink">{target.title}</h2>
      <VideoPlayer
        muxPlaybackId={target.sourceUrl?.includes("mux.com") ? target.providerVideoId : null}
        youtubeVideoId={target.sourceUrl?.includes("mux.com") ? null : target.providerVideoId}
        isShort={target.isShort ?? false}
        poster={cover}
        posterUrl={mediaSrc(cover?.url)}
        title={target.title}
      />
    </SectionShell>
  );
}

export function SchoolsPartnersBlockView({
  heading,
  description,
  benefits,
  link,
  layout,
  background,
  colourScheme,
}: {
  heading: string;
  description?: string | null;
  benefits: { id?: string | null; title: string; text: string }[];
  link?: { label: string; url: string } | null;
  layout?: SectionLayoutConfig | null;
  background?: SectionBackgroundConfig | null;
  colourScheme?: ColourScheme | null;
}) {
  return (
    <SectionShell layout={layout} background={background} colourScheme={colourScheme} defaultPadding="standard">
      <Card className="bg-soft">
        <CardContent className="grid gap-8 p-6 md:grid-cols-2 md:p-10">
          <div className="space-y-4">
            <h2 className="text-3xl font-bold text-ink">{heading}</h2>
            {description ? <p className="text-muted">{description}</p> : null}
            {link?.url ? <LinkButton link={link} /> : null}
          </div>
          <ul className="space-y-4">
            {benefits.map((benefit, index) => (
              <li key={benefit.id ?? `${benefit.title}-${index}`}>
                <h3 className="font-semibold text-ink">{benefit.title}</h3>
                <p className="text-muted">{benefit.text}</p>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </SectionShell>
  );
}

export function NewsletterBlockView({
  heading,
  description,
  buttonLabel,
  source = "page_section",
  layout,
  background,
  colourScheme,
}: {
  heading: string;
  description?: string | null;
  buttonLabel?: string | null;
  source?: string;
  layout?: SectionLayoutConfig | null;
  background?: SectionBackgroundConfig | null;
  colourScheme?: ColourScheme | null;
}) {
  const isSideBySide = layout?.direction === "side-by-side";
  return (
    <SectionShell layout={layout} background={background} colourScheme={colourScheme} defaultPadding="standard">
      <Card>
        <CardContent
          className={
            isSideBySide
              ? "grid items-center gap-6 p-6 md:p-10 lg:grid-cols-2"
              : "space-y-4 p-6 md:p-10"
          }
        >
          {isSideBySide ? (
            <div className="space-y-4">
              <h2 className="text-3xl font-bold text-ink">{heading}</h2>
              {description ? (
                <p className={cn("max-w-2xl text-muted", resolveMaxWidthAlign(layout?.textAlign))}>
                  {description}
                </p>
              ) : null}
            </div>
          ) : (
            <>
              <h2 className="text-3xl font-bold text-ink">{heading}</h2>
              {description ? (
                <p className={cn("max-w-2xl text-muted", resolveMaxWidthAlign(layout?.textAlign))}>
                  {description}
                </p>
              ) : null}
            </>
          )}
          <NewsletterForm source={source} buttonLabel={buttonLabel ?? undefined} />
        </CardContent>
      </Card>
    </SectionShell>
  );
}

export function ContactBlockView({
  heading,
  description,
  buttonLabel,
  successMessage,
  layout,
  background,
  colourScheme,
}: {
  heading: string;
  description?: string | null;
  buttonLabel?: string | null;
  successMessage?: string | null;
  layout?: SectionLayoutConfig | null;
  background?: SectionBackgroundConfig | null;
  colourScheme?: ColourScheme | null;
}) {
  return (
    <SectionShell
      layout={layout}
      background={background}
      colourScheme={colourScheme}
      defaultPadding="standard"
      containerClassName="max-w-3xl"
    >
      <InquiryForm
        heading={heading}
        description={description ?? undefined}
        buttonLabel={buttonLabel ?? undefined}
        successMessage={successMessage ?? undefined}
      />
    </SectionShell>
  );
}

export function ComingSoonBlockView({
  heading,
  description,
  showWaitlist,
  layout,
  background,
  colourScheme,
}: {
  heading: string;
  description?: string | null;
  showWaitlist?: boolean | null;
  layout?: SectionLayoutConfig | null;
  background?: SectionBackgroundConfig | null;
  colourScheme?: ColourScheme | null;
}) {
  return (
    <SectionShell
      layout={layout}
      background={background}
      colourScheme={colourScheme}
      defaultPadding="standard"
      tone="ink"
      containerClassName="space-y-5"
    >
      <Badge variant="secondary">Coming soon</Badge>
      <h2 className="text-3xl font-bold">{heading}</h2>
      {description ? (
        <p className={cn("max-w-2xl text-paper/80", resolveMaxWidthAlign(layout?.textAlign))}>
          {description}
        </p>
      ) : null}
      {showWaitlist ? <WaitlistForm heading={heading} /> : null}
    </SectionShell>
  );
}

export function CtaBannerBlockView({
  heading,
  headingRich,
  text: bannerText,
  textRich,
  link,
  layout,
  background,
  colourScheme,
}: {
  heading: string;
  headingRich?: RichTextData;
  text?: string | null;
  textRich?: RichTextData;
  link?: { label: string; url: string } | null;
  layout?: SectionLayoutConfig | null;
  background?: SectionBackgroundConfig | null;
  colourScheme?: ColourScheme | null;
}) {
  return (
    <SectionShell layout={layout} background={background} colourScheme={colourScheme} defaultPadding="standard">
      <Card className="bg-ink text-paper">
        <CardContent className="space-y-4 p-6 md:p-10">
          <h2 className="font-serif text-3xl font-bold">
            <InlineRichText value={headingRich} fallback={heading} />
          </h2>
          {(bannerText || textRich) ? (
            <p className={cn("max-w-2xl text-paper/80", resolveMaxWidthAlign(layout?.textAlign))}>
              <InlineRichText value={textRich} fallback={bannerText} />
            </p>
          ) : null}
          {link?.url ? <LinkButton link={link} /> : null}
        </CardContent>
      </Card>
    </SectionShell>
  );
}

export function VideoCardPresentation({ video }: { video: Video }) {
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <>
      <Card className="h-full flex flex-col">
        <button
          type="button"
          onClick={() => setDialogOpen(true)}
          aria-label={`Watch ${video.title}`}
          className="group block w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <div
            className={cn(
              "relative overflow-hidden bg-muted",
              video.isShort ? "mx-auto aspect-portrait max-h-[80vh] w-full max-w-[45vh]" : "aspect-video",
            )}
          >
            <VideoCover
              cover={populated(video.cover)}
              title={video.title}
              shape={video.isShort ? "short" : "landscape"}
              sizes="(min-width: 1024px) 360px, (min-width: 768px) 50vw, 100vw"
              className="transition-transform group-hover:scale-105"
            />
          </div>
        </button>
        <CardContent className="space-y-2 pt-4 flex-1">
          <div className="flex flex-wrap gap-2">
            {video.isShort ? <Badge variant="secondary">Short</Badge> : null}
            {video.categories?.flatMap((entry) => {
              const category = populated(entry);
              return category ? [<Badge key={category.id} variant="outline">{category.name}</Badge>] : [];
            })}
          </div>
          <Link href={`/explore/${video.slug}`} className="hover:text-green transition-colors">
            <CardTitle className="text-lg">{video.title}</CardTitle>
          </Link>
          {video.description ? <CardDescription className="line-clamp-3">{video.description}</CardDescription> : null}
        </CardContent>
      </Card>

      <VideoDialog
        video={video}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </>
  );
}

export function ProgramCardsPresentation({
  records,
  layout,
}: {
  records: (Announcement | Event | Campaign | Course)[];
  layout?: SectionLayoutConfig | null;
}) {
  if (!records.length) return null;
  return (
    <div
      className={cn(
        "grid",
        resolveGap(layout?.gap) || "gap-5",
        resolveColumnsGrid(layout?.columns, "sm:grid-cols-2 lg:grid-cols-3"),
      )}
    >
      {records.map((item) => {
        const flyer = populated(item.flyer);
        const external = typeof item.ctaUrl === "string" && safePageLink(item.ctaUrl) === true;
        return (
          <Card key={item.id} className="h-full">
            {flyer?.url || typeof item.flyer === "number" ? (
              <div className="relative aspect-video bg-soft">
                <MediaImage
                  value={item.flyer}
                  sizes="(min-width: 1024px) 360px, (min-width: 768px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>
            ) : null}
            <CardHeader>
              <CardTitle className="text-lg">{item.title}</CardTitle>
              <CardDescription>{item.description ?? ""}</CardDescription>
            </CardHeader>
            {external && item.ctaLabel ? (
              <CardContent>
                <a
                  href={item.ctaUrl ?? "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonVariants({ variant: "link" })}
                >
                  {item.ctaLabel}
                </a>
              </CardContent>
            ) : null}
          </Card>
        );
      })}
    </div>
  );
}

export function PreviewEmptyState({
  message,
  loading = false,
}: {
  message: string;
  loading?: boolean;
}) {
  return (
    <div
      data-testid="preview-empty-state"
      className="rounded-xl border border-dashed border-amber-500/60 bg-amber-50/90 px-5 py-6 text-sm text-amber-950"
    >
      <div className="mb-1 flex items-center gap-2">
        <Badge variant="outline" className="border-amber-600/40 text-amber-900">
          Preview Notice
        </Badge>
        <span className="font-semibold">{loading ? "Loading preview content…" : "No matching published content"}</span>
      </div>
      <p className="text-amber-900/90">{message}</p>
    </div>
  );
}

export interface CarouselDisplayOptions {
  displayMode?: string | null;
  showDots?: boolean | null;
  showArrows?: boolean | null;
  loop?: boolean | null;
  autoplay?: boolean | null;
  autoplayInterval?: string | null;
}

export function VideoRowBlockView({
  title,
  description,
  cta,
  videos,
  carousel,
  layout,
  background,
  colourScheme,
  emptyStateMessage,
  isLoading,
}: {
  title: string;
  description?: string | null;
  cta?: SectionHeaderLink | null;
  videos: Video[];
  carousel?: CarouselDisplayOptions;
  layout?: SectionLayoutConfig | null;
  background?: SectionBackgroundConfig | null;
  colourScheme?: ColourScheme | null;
  emptyStateMessage?: string;
  isLoading?: boolean;
}) {
  const isCarousel = carousel?.displayMode === "carousel";
  return (
    <SectionShell
      layout={layout}
      background={background}
      colourScheme={colourScheme}
      defaultPadding="standard"
      containerClassName="space-y-6"
    >
      <SectionHeader
        title={title}
        description={description}
        cta={cta}
        layout={layout}
      />
      {videos.length === 0 && emptyStateMessage ? (
        <PreviewEmptyState message={emptyStateMessage} loading={isLoading} />
      ) : isCarousel ? (
        <ContentCarousel
          loop={Boolean(carousel?.loop)}
          autoplay={Boolean(carousel?.autoplay)}
          autoplayInterval={carousel?.autoplayInterval ? Number(carousel.autoplayInterval) * 1000 : 5000}
          showDots={carousel?.showDots ?? true}
          showArrows={carousel?.showArrows ?? true}
          ariaLabel={title}
        >
          {videos.map((video) => (
            <VideoCardPresentation key={video.id} video={video} />
          ))}
        </ContentCarousel>
      ) : (
        <div
          className={cn(
            "grid",
            resolveGap(layout?.gap) || "gap-5",
            resolveColumnsGrid(layout?.columns, "sm:grid-cols-2 lg:grid-cols-3"),
          )}
        >
          {videos.map((video) => (
            <VideoCardPresentation key={video.id} video={video} />
          ))}
        </div>
      )}
    </SectionShell>
  );
}

export function AnnouncementsBlockView({
  records,
  layout,
  background,
  colourScheme,
  emptyStateMessage,
  isLoading,
}: {
  records: Announcement[];
  layout?: SectionLayoutConfig | null;
  background?: SectionBackgroundConfig | null;
  colourScheme?: ColourScheme | null;
  emptyStateMessage?: string;
  isLoading?: boolean;
}) {
  return (
    <SectionShell
      layout={layout}
      background={background}
      colourScheme={colourScheme}
      defaultPadding="standard"
      containerClassName="space-y-6"
    >
      <h2 className="text-3xl font-bold text-ink">Announcements</h2>
      {records.length === 0 && emptyStateMessage ? (
        <PreviewEmptyState message={emptyStateMessage} loading={isLoading} />
      ) : (
        <ProgramCardsPresentation records={records} layout={layout} />
      )}
    </SectionShell>
  );
}

export function ProgramsBlockView({
  title,
  records,
  layout,
  background,
  colourScheme,
  emptyStateMessage,
  isLoading,
}: {
  title: string;
  records: (Announcement | Event | Campaign | Course)[];
  layout?: SectionLayoutConfig | null;
  background?: SectionBackgroundConfig | null;
  colourScheme?: ColourScheme | null;
  emptyStateMessage?: string;
  isLoading?: boolean;
}) {
  return (
    <SectionShell
      layout={layout}
      background={background}
      colourScheme={colourScheme}
      defaultPadding="standard"
      containerClassName="space-y-6"
    >
      <SectionHeader title={title} layout={layout} />
      {records.length === 0 && emptyStateMessage ? (
        <PreviewEmptyState message={emptyStateMessage} loading={isLoading} />
      ) : (
        <ProgramCardsPresentation records={records} layout={layout} />
      )}
    </SectionShell>
  );
}

export function FaqBlockView({
  items,
  layout,
  background,
  colourScheme,
  emptyStateMessage,
  isLoading,
}: {
  items: Faq[];
  layout?: SectionLayoutConfig | null;
  background?: SectionBackgroundConfig | null;
  colourScheme?: ColourScheme | null;
  emptyStateMessage?: string;
  isLoading?: boolean;
}) {
  return (
    <SectionShell
      layout={layout}
      background={background}
      colourScheme={colourScheme}
      defaultPadding="standard"
      containerClassName="max-w-3xl space-y-5"
    >
      <h2 className="text-3xl font-bold text-ink">Frequently asked questions</h2>
      {items.length === 0 && emptyStateMessage ? (
        <PreviewEmptyState message={emptyStateMessage} loading={isLoading} />
      ) : (
        <div className="space-y-3">
          {items.map((faq) => (
            <details key={faq.id} className="rounded-xl border border-line bg-card p-5">
              <summary className="cursor-pointer font-semibold text-ink">{faq.question}</summary>
              <div className="mt-4">
                <RichText value={faq.answer} />
              </div>
            </details>
          ))}
        </div>
      )}
    </SectionShell>
  );
}

export function TestimonialsBlockView({
  title,
  items,
  layout,
  background,
  colourScheme,
  emptyStateMessage,
  isLoading,
}: {
  title?: string | null;
  items: Testimonial[];
  layout?: SectionLayoutConfig | null;
  background?: SectionBackgroundConfig | null;
  colourScheme?: ColourScheme | null;
  emptyStateMessage?: string;
  isLoading?: boolean;
}) {
  return (
    <SectionShell
      layout={layout}
      background={background}
      colourScheme={colourScheme}
      defaultPadding="standard"
      tone="soft"
      containerClassName="space-y-6"
    >
      {title ? <SectionHeader title={title} layout={layout} /> : null}
      {items.length === 0 && emptyStateMessage ? (
        <PreviewEmptyState message={emptyStateMessage} loading={isLoading} />
      ) : (
        <div
          className={cn(
            "grid",
            resolveGap(layout?.gap) || "gap-5",
            resolveColumnsGrid(layout?.columns, "md:grid-cols-2"),
          )}
        >
          {items.map((item) => (
            <Card key={item.id}>
              <CardContent className="space-y-4 pt-5">
                <blockquote className="text-lg leading-relaxed text-ink">“{item.quote}”</blockquote>
                <p className="font-semibold text-ink">
                  {item.name}
                  {item.roleOrganization ? <span className="font-normal text-muted"> · {item.roleOrganization}</span> : null}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </SectionShell>
  );
}

export function LogoStripBlockView({
  title,
  items,
  carousel,
  layout,
  background,
  colourScheme,
  emptyStateMessage,
  isLoading,
}: {
  title?: string | null;
  items: Logo[];
  carousel?: CarouselDisplayOptions;
  layout?: SectionLayoutConfig | null;
  background?: SectionBackgroundConfig | null;
  colourScheme?: ColourScheme | null;
  emptyStateMessage?: string;
  isLoading?: boolean;
}) {
  const isCarousel = carousel?.displayMode === "carousel";
  return (
    <SectionShell
      layout={layout}
      background={background}
      colourScheme={colourScheme}
      defaultPadding="compact"
      containerClassName="space-y-5"
    >
      {title ? (
        <h2 className={cn("text-2xl font-bold text-ink", layout?.textAlign ? "" : "text-center")}>
          {title}
        </h2>
      ) : null}
      {items.length === 0 && emptyStateMessage ? (
        <PreviewEmptyState message={emptyStateMessage} loading={isLoading} />
      ) : isCarousel ? (
        <ContentCarousel
          loop={Boolean(carousel?.loop)}
          autoplay={Boolean(carousel?.autoplay)}
          autoplayInterval={carousel?.autoplayInterval ? Number(carousel.autoplayInterval) * 1000 : 5000}
          showDots={carousel?.showDots ?? true}
          showArrows={carousel?.showArrows ?? true}
          itemClassName="basis-1/2 sm:basis-1/3 md:basis-1/4 lg:basis-1/6 flex items-center justify-center p-4"
          ariaLabel={title || "Partner logos"}
        >
          {items.map((item) => {
            const logo = populated(item.logo);
            const logoSrc = mediaSrc(logo?.url);
            if (!logoSrc) return null;
            const image = (
              <Image
                src={logoSrc}
                alt={logo?.altText ?? item.name}
                width={200}
                height={100}
                className="max-h-16 w-auto object-contain"
              />
            );
            return (
              <div key={item.id} className="flex items-center justify-center h-full">
                {item.link ? (
                  <a href={item.link} target="_blank" rel="noopener noreferrer" aria-label={item.name}>
                    {image}
                  </a>
                ) : (
                  image
                )}
              </div>
            );
          })}
        </ContentCarousel>
      ) : (
        <ul
          className={cn(
            "flex flex-wrap items-center",
            resolveGap(layout?.gap) || "gap-8",
            resolveJustifyContent(layout?.justifyContent) ||
              resolveFlexJustify(layout?.textAlign) ||
              "justify-center",
          )}
        >
          {items.map((item) => {
            const logo = populated(item.logo);
            const logoSrc = mediaSrc(logo?.url);
            if (!logoSrc) return null;
            const image = (
              <Image
                src={logoSrc}
                alt={logo?.altText ?? item.name}
                width={200}
                height={100}
                className="max-h-16 w-auto object-contain"
              />
            );
            return (
              <li key={item.id}>
                {item.link ? (
                  <a href={item.link} target="_blank" rel="noopener noreferrer" aria-label={item.name}>
                    {image}
                  </a>
                ) : (
                  image
                )}
              </li>
            );
          })}
        </ul>
      )}
    </SectionShell>
  );
}


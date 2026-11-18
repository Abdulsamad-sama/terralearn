"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button-variants";
import { VideoPlayer } from "@/components/admin/video-player";
import { NewsletterForm } from "@/components/newsletter-form";
import { InquiryForm } from "@/components/inquiry-form";
import { WaitlistForm } from "@/components/waitlist-form";
import { safePageLink } from "@/components/payload/blocks/validation";
import { mediaSrc } from "@/lib/cms/media-url";
import type { Announcement, Campaign, Course, Event, Media, Video } from "@/payload-types";

export type RecordValue = Record<string, unknown>;

export function isRecord(value: unknown): value is RecordValue {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function populated<T>(value: number | T | null | undefined): T | null {
  return typeof value === "object" && value !== null ? value : null;
}

export function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export function childrenOf(value: unknown): unknown[] {
  return isRecord(value) && Array.isArray(value.children) ? value.children : [];
}

export type RichTextData = unknown;

export function renderRichTextNode(value: unknown, key: string): ReactNode {
  if (!isRecord(value)) return null;
  const nodeType = text(value.type);
  const children = childrenOf(value).map((child, index) => renderRichTextNode(child, `${key}-${index}`));

  if (nodeType === "text") {
    const format = typeof value.format === "number" ? value.format : 0;
    let node: ReactNode = text(value.text);
    if ((format & 1) !== 0) node = <strong>{node}</strong>;
    if ((format & 2) !== 0) node = <em>{node}</em>;
    return <span key={key}>{node}</span>;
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
    if (typeof value === "number") {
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
    } else {
      setAsyncMedia(null);
    }
  }, [value]);

  const image = populated(value) ?? asyncMedia;
  const src = mediaSrc(image?.url);
  if (!src) return null;
  return <Image src={src} alt={image?.altText ?? ""} fill sizes={sizes} className={className} />;
}

export function HeroBlockView({
  eyebrow,
  heading,
  subheading,
  primaryLink,
  secondaryLink,
  image,
}: {
  eyebrow?: string | null;
  heading: string;
  subheading?: string | null;
  primaryLink?: { label: string; url: string } | null;
  secondaryLink?: { label: string; url: string } | null;
  image?: number | Media | null;
}) {
  const hasImage = Boolean(populated(image)?.url || typeof image === "number");
  return (
    <section className="bg-soft py-16 md:py-24">
      <Container className="grid items-center gap-10 lg:grid-cols-2">
        <div className="space-y-6">
          {eyebrow ? <p className="text-sm font-bold uppercase tracking-wide text-green">{eyebrow}</p> : null}
          <h1 className="max-w-3xl text-4xl font-black leading-tight text-ink md:text-6xl">{heading}</h1>
          {subheading ? <p className="max-w-2xl text-lg leading-relaxed text-muted md:text-xl">{subheading}</p> : null}
          <div className="flex flex-wrap gap-3">
            {primaryLink?.url ? <LinkButton link={primaryLink} /> : null}
            {secondaryLink?.url ? (
              <SafeLink
                href={secondaryLink.url}
                label={secondaryLink.label}
                className={buttonVariants({ variant: "outline", size: "lg" })}
              />
            ) : null}
          </div>
        </div>
        {hasImage ? (
          <div className="relative aspect-video overflow-hidden rounded-2xl bg-card">
            <MediaImage value={image} sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </div>
        ) : null}
      </Container>
    </section>
  );
}

export function RichTextBlockView({ content }: { content: RichTextData }) {
  return (
    <section className="py-12 md:py-16">
      <Container className="max-w-3xl">
        <RichText value={content} />
      </Container>
    </section>
  );
}

export function TextMediaBlockView({
  heading,
  content,
  image,
  imageSide,
}: {
  heading: string;
  content: RichTextData;
  image?: number | Media | null;
  imageSide?: "left" | "right" | null;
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
    <section className="py-12 md:py-16">
      <Container className="grid items-center gap-8 lg:grid-cols-2">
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
      </Container>
    </section>
  );
}

export function FeaturedVideoBlockView({ video }: { video: number | Video | null | undefined }) {
  const [asyncVideo, setAsyncVideo] = useState<Video | null>(null);

  useEffect(() => {
    if (typeof video === "number") {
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
    } else {
      setAsyncVideo(null);
    }
  }, [video]);

  const target = populated(video) ?? asyncVideo;
  if (!target || target._status !== "published") return null;
  const cover = populated(target.cover);

  return (
    <section className="py-12 md:py-16">
      <Container className="space-y-5">
        <h2 className="text-3xl font-bold text-ink">{target.title}</h2>
        <VideoPlayer
          youtubeVideoId={target.providerVideoId}
          isShort={target.isShort ?? false}
          posterUrl={mediaSrc(cover?.url)}
          title={target.title}
        />
      </Container>
    </section>
  );
}

export function SchoolsPartnersBlockView({
  heading,
  description,
  benefits,
  link,
}: {
  heading: string;
  description?: string | null;
  benefits: { id?: string | null; title: string; text: string }[];
  link?: { label: string; url: string } | null;
}) {
  return (
    <section className="py-12 md:py-16">
      <Container>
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
      </Container>
    </section>
  );
}

export function NewsletterBlockView({
  heading,
  description,
  buttonLabel,
  source = "page_section",
}: {
  heading: string;
  description?: string | null;
  buttonLabel?: string | null;
  source?: string;
}) {
  return (
    <section className="py-12 md:py-16">
      <Container>
        <Card>
          <CardContent className="space-y-4 p-6 md:p-10">
            <h2 className="text-3xl font-bold text-ink">{heading}</h2>
            {description ? <p className="max-w-2xl text-muted">{description}</p> : null}
            <NewsletterForm source={source} buttonLabel={buttonLabel ?? undefined} />
          </CardContent>
        </Card>
      </Container>
    </section>
  );
}

export function ContactBlockView({
  heading,
  description,
  buttonLabel,
  successMessage,
}: {
  heading: string;
  description?: string | null;
  buttonLabel?: string | null;
  successMessage?: string | null;
}) {
  return (
    <section className="py-12 md:py-16">
      <Container className="max-w-3xl">
        <InquiryForm
          heading={heading}
          description={description ?? undefined}
          buttonLabel={buttonLabel ?? undefined}
          successMessage={successMessage ?? undefined}
        />
      </Container>
    </section>
  );
}

export function ComingSoonBlockView({
  heading,
  description,
  showWaitlist,
}: {
  heading: string;
  description?: string | null;
  showWaitlist?: boolean | null;
}) {
  return (
    <section className="bg-ink py-12 text-paper md:py-16">
      <Container className="space-y-5">
        <Badge variant="secondary">Coming soon</Badge>
        <h2 className="text-3xl font-bold">{heading}</h2>
        {description ? <p className="max-w-2xl text-paper/80">{description}</p> : null}
        {showWaitlist ? <WaitlistForm heading={heading} /> : null}
      </Container>
    </section>
  );
}

export function CtaBannerBlockView({
  heading,
  text: bannerText,
  link,
}: {
  heading: string;
  text?: string | null;
  link?: { label: string; url: string } | null;
}) {
  return (
    <section className="py-12 md:py-16">
      <Container>
        <Card className="bg-ink text-paper">
          <CardContent className="space-y-4 p-6 md:p-10">
            <h2 className="text-3xl font-bold">{heading}</h2>
            {bannerText ? <p className="max-w-2xl text-paper/80">{bannerText}</p> : null}
            {link?.url ? <LinkButton link={link} /> : null}
          </CardContent>
        </Card>
      </Container>
    </section>
  );
}

export function VideoCardPresentation({ video }: { video: Video }) {
  return (
    <Card className="h-full">
      <Link
        href={`/explore/${video.slug}`}
        className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label={`Open ${video.title}`}
      >
        <div className="relative aspect-video overflow-hidden bg-muted">
          <MediaImage
            value={video.cover}
            sizes="(min-width: 1024px) 360px, (min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform group-hover:scale-105"
          />
        </div>
        <CardContent className="space-y-2 pt-4">
          <div className="flex flex-wrap gap-2">
            {video.isShort ? <Badge variant="secondary">Short</Badge> : null}
            {video.categories?.flatMap((entry) => {
              const category = populated(entry);
              return category ? [<Badge key={category.id} variant="outline">{category.name}</Badge>] : [];
            })}
          </div>
          <CardTitle className="text-lg">{video.title}</CardTitle>
          {video.description ? <CardDescription className="line-clamp-3">{video.description}</CardDescription> : null}
        </CardContent>
      </Link>
    </Card>
  );
}

export function ProgramCardsPresentation({ records }: { records: (Announcement | Event | Campaign | Course)[] }) {
  if (!records.length) return null;
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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


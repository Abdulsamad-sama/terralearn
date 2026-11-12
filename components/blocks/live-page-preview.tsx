"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { useLivePreview } from "@payloadcms/live-preview-react";
import { VideoPlayer } from "@/components/admin/video-player";
import { InquiryForm } from "@/components/inquiry-form";
import { NewsletterForm } from "@/components/newsletter-form";
import { WaitlistForm } from "@/components/waitlist-form";
import { Container } from "@/components/ui/Container";
import { Card, CardContent } from "@/components/ui/card";
import type { Home, Page, Video } from "@/payload-types";
import { safePageLink } from "@/components/payload/blocks/validation";
import { mediaSrc } from "@/lib/cms/media-url";

type Sections = Page["sections"] | Home["sections"];
type Section = NonNullable<Sections>[number];
type RecordValue = Record<string, unknown>;

function record(value: unknown): RecordValue | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? Object.fromEntries(Object.entries(value))
    : null;
}

function populated<T>(value: number | T | null | undefined): T | null {
  return typeof value === "object" && value !== null ? value : null;
}

function string(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function safeLink(link: unknown) {
  const item = record(link);
  const label = string(item?.label);
  const href = string(item?.url);
  if (!label || safePageLink(href) !== true) return null;
  return href.startsWith("https://")
    ? <a className="inline-flex rounded-lg bg-green px-4 py-2 font-semibold text-paper" href={href} target="_blank" rel="noopener noreferrer">{label}</a>
    : <Link className="inline-flex rounded-lg bg-green px-4 py-2 font-semibold text-paper" href={href}>{label}</Link>;
}

function textFromRichText(value: unknown, key = "rich"): ReactNode {
  const item = record(value);
  if (!item) return null;
  const children = Array.isArray(item.children) ? item.children : [];
  const rendered = children.map((child, index) => textFromRichText(child, `${key}-${index}`));
  const type = string(item.type);
  if (type === "text") return <span key={key}>{string(item.text)}</span>;
  if (type === "heading") return <h2 key={key} className="mb-3 mt-6 text-2xl font-bold">{rendered}</h2>;
  if (type === "paragraph") return <p key={key} className="mb-3 leading-relaxed text-muted">{rendered}</p>;
  if (type === "list") return <ul key={key} className="mb-4 list-disc space-y-2 pl-6">{rendered}</ul>;
  if (type === "listitem") return <li key={key}>{rendered}</li>;
  if (type === "quote") return <blockquote key={key} className="border-l-4 border-brand-accent pl-4">{rendered}</blockquote>;
  return rendered.length ? <span key={key}>{rendered}</span> : null;
}

function PreviewVideo({ value }: { value: number | Video | null }) {
  const video = populated(value);
  if (!video || video._status !== "published") return null;
  const cover = populated(video.cover);
  return (
    <Card>
      <CardContent className="space-y-3 p-4">
        <VideoPlayer youtubeVideoId={video.providerVideoId} isShort={video.isShort ?? false} posterUrl={mediaSrc(cover?.url)} title={video.title} />
        <h3 className="font-semibold text-ink">{video.title}</h3>
        {video.description ? <p className="text-sm text-muted">{video.description}</p> : null}
      </CardContent>
    </Card>
  );
}

function PreviewBlock({ section }: { section: Section }) {
  switch (section.blockType) {
    case "hero":
      return <section className="bg-soft py-12"><Container className="space-y-5"><p className="text-sm font-semibold uppercase text-green">{section.eyebrow}</p><h1 className="max-w-3xl text-4xl font-black text-ink md:text-6xl">{section.heading}</h1><p className="max-w-2xl text-lg text-muted">{section.subheading}</p><div className="flex flex-wrap gap-3">{safeLink(section.primaryLink)}{safeLink(section.secondaryLink)}</div></Container></section>;
    case "richText":
      return <section className="py-10"><Container className="max-w-3xl">{textFromRichText(section.content)}</Container></section>;
    case "textMedia": {
      const image = populated(section.image);
      const imageSrc = mediaSrc(image?.url);
      return <section className="py-10"><Container className="grid items-center gap-6 md:grid-cols-2"><div><h2 className="mb-4 text-3xl font-bold">{section.heading}</h2>{textFromRichText(section.content)}</div>{imageSrc ? <Image src={imageSrc} alt={image?.altText ?? ""} width={960} height={540} className="rounded-xl object-cover" /> : null}</Container></section>;
    }
    case "featuredVideo":
      return <section className="py-10"><Container><PreviewVideo value={section.video} /></Container></section>;
    case "videoRow": {
      const videos = (section.videos ?? []).flatMap((value) => {
        const video = populated(value);
        return video?._status === "published" ? [video] : [];
      }).slice(0, section.maxItems);
      return <section className="py-10"><Container className="space-y-5"><h2 className="text-3xl font-bold">{section.title}</h2>{section.source === "category" ? <p className="text-muted">Published videos from the selected category appear here.</p> : <div className="grid gap-4 md:grid-cols-2">{videos.map((video) => <PreviewVideo key={video.id} value={video} />)}</div>}</Container></section>;
    }
    case "announcements":
      return <section className="py-10"><Container><h2 className="text-3xl font-bold">Announcements</h2><p className="mt-3 text-muted">Active published announcements appear here.</p></Container></section>;
    case "programs": {
      const items = (section.items ?? []).flatMap((item) => {
        const value = populated(item.value);
        return value?._status === "published" ? [value] : [];
      }).slice(0, section.maxItems);
      return <section className="py-10"><Container className="space-y-5"><h2 className="text-3xl font-bold">{section.title || "Upcoming events and campaigns"}</h2>{section.selection === "upcoming" ? <p className="text-muted">Upcoming published entries appear here.</p> : <div className="grid gap-4 md:grid-cols-2">{items.map((item) => <Card key={item.id}><CardContent className="p-4"><h3 className="font-semibold">{string(record(item)?.title)}</h3><p className="text-sm text-muted">{string(record(item)?.description)}</p></CardContent></Card>)}</div>}</Container></section>;
    }
    case "faq":
      return <section className="py-10"><Container className="space-y-4"><h2 className="text-3xl font-bold">Frequently asked questions</h2>{section.selection === "placement" ? <p className="text-muted">Published FAQs for the selected placements appear here.</p> : (section.items ?? []).flatMap((value) => { const faq = populated(value); return faq?._status === "published" ? [faq] : []; }).slice(0, section.maxItems).map((faq) => <details key={faq.id} className="rounded-xl border border-line p-4"><summary className="cursor-pointer font-semibold">{faq.question}</summary><div className="mt-3">{textFromRichText(faq.answer)}</div></details>)}</Container></section>;
    case "testimonials":
      return <section className="bg-soft py-10"><Container className="space-y-5"><h2 className="text-3xl font-bold">{section.title || "Testimonials"}</h2>{section.selection === "all" ? <p className="text-muted">Published consent-confirmed testimonials appear here.</p> : <div className="grid gap-4 md:grid-cols-2">{(section.items ?? []).flatMap((value) => { const item = populated(value); return item?._status === "published" && item.consentConfirmed ? [item] : []; }).slice(0, section.maxItems).map((item) => <Card key={item.id}><CardContent className="space-y-3 p-4"><p>“{item.quote}”</p><p className="font-semibold">{item.name}</p></CardContent></Card>)}</div>}</Container></section>;
    case "logoStrip":
      return <section className="py-10"><Container className="space-y-4"><h2 className="text-center text-2xl font-bold">{section.title || "Partner logos"}</h2><p className="text-center text-muted">Published partner logos appear here.</p></Container></section>;
    case "schoolsPartners":
      return <section className="py-10"><Container className="rounded-xl bg-soft p-6"><h2 className="text-3xl font-bold">{section.heading}</h2><p className="my-4 text-muted">{section.description}</p><ul className="space-y-3">{section.benefits.map((item, index) => <li key={item.id ?? `${item.title}-${index}`}><h3 className="font-semibold">{item.title}</h3><p className="text-muted">{item.text}</p></li>)}</ul><div className="mt-5">{safeLink(section.link)}</div></Container></section>;
    case "newsletterCta":
      return <section className="py-10"><Container className="space-y-4"><h2 className="text-3xl font-bold">{section.heading}</h2><p className="text-muted">{section.description}</p><NewsletterForm source="page_preview" buttonLabel={section.buttonLabel} /></Container></section>;
    case "contactForm":
      return <section className="py-10"><Container><InquiryForm heading={section.heading} description={section.description} buttonLabel={section.buttonLabel} successMessage={section.successMessage} /></Container></section>;
    case "comingSoon":
      return <section className="bg-ink py-10 text-paper"><Container className="space-y-4"><h2 className="text-3xl font-bold">{section.heading}</h2><p>{section.description}</p>{section.showWaitlist ? <WaitlistForm heading={section.heading} /> : null}</Container></section>;
    case "ctaBanner":
      return <section className="py-10"><Container className="space-y-4 rounded-xl bg-ink p-6 text-paper"><h2 className="text-3xl font-bold">{section.heading}</h2><p>{section.text}</p>{safeLink(section.link)}</Container></section>;
    default:
      return null;
  }
}

export function LivePagePreview({ initialData, serverURL }: { initialData: { title?: string; sections?: Sections }; serverURL: string }) {
  const { data } = useLivePreview<{ title?: string; sections?: Sections }>({ initialData, serverURL, depth: 3 });
  const hasHero = data.sections?.some((section) => section.blockType === "hero") ?? false;
  return <><div className="sr-only">{data.title ? `Preview: ${data.title}` : "Live page preview"}</div>{!hasHero && data.title ? <Container className="pt-8"><h1 className="text-4xl font-bold text-ink">{data.title}</h1></Container> : null}{data.sections?.map((section, index) => <PreviewBlock key={section.id ?? `${section.blockType}-${index}`} section={section} />)}</>;
}

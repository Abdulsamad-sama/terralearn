"use client";

import { useEffect, useMemo, useState } from "react";
import { useLivePreview } from "@payloadcms/live-preview-react";
import { Container } from "@/components/ui/Container";
import type { ColourScheme } from "@/lib/design/colour-scheme";
import type { SectionBackgroundConfig } from "@/lib/design/section-background";
import {
  announcementsQueryKey,
  EMPTY_PREVIEW_SECTION_DATA,
  faqQueryKey,
  logoStripQueryKey,
  numericId,
  programsQueryKey,
  testimonialsQueryKey,
  videoRowQueryKey,
  type PreviewSectionDataMap,
} from "@/lib/cms/preview-section-keys";
import type {
  Announcement,
  Campaign,
  Course,
  Event,
  Faq,
  Home,
  Logo,
  Media,
  Page,
  Testimonial,
  Video,
} from "@/payload-types";
import {
  AnnouncementsBlockView,
  ComingSoonBlockView,
  ContactBlockView,
  CtaBannerBlockView,
  FaqBlockView,
  FeaturedVideoBlockView,
  HeroBlockView,
  LogoStripBlockView,
  NewsletterBlockView,
  ProgramsBlockView,
  RichTextBlockView,
  SchoolsPartnersBlockView,
  TextMediaBlockView,
  TestimonialsBlockView,
  VideoRowBlockView,
  populated,
  type CarouselDisplayOptions,
} from "@/components/blocks/section-presentation";
import {
  MarqueeBlockView,
  MascotGridBlockView,
  PathwayCardsBlockView,
  PricingCardsBlockView,
  StepsGridBlockView,
  SubjectsListBlockView,
  WithWaveDivider,
  type DividerConfig,
} from "@/components/blocks/redesign-sections";

type Sections = Page["sections"] | Home["sections"];
type Section = NonNullable<Sections>[number];

const PROGRAM_TITLES = {
  events: "Upcoming events",
  campaigns: "Campaigns",
  announcements: "Announcements",
  courses: "Courses",
} as const;

function resolveMediaRef(
  value: number | Media | null | undefined,
  mediaById: Record<string, Media>,
): number | Media | null | undefined {
  if (typeof value === "number") {
    return mediaById[String(value)] ?? value;
  }
  return value;
}

function resolveVideoRef(
  value: number | Video | null | undefined,
  videoById: Record<string, Video>,
): number | Video | null | undefined {
  if (typeof value === "number") {
    return videoById[String(value)] ?? value;
  }
  return value;
}

function resolveBackgroundRefs(
  raw: SectionBackgroundConfig | null | undefined,
  data: PreviewSectionDataMap,
): SectionBackgroundConfig | null {
  if (!raw) return null;
  if (raw.type === "image") {
    return { ...raw, image: resolveMediaRef(raw.image, data.mediaById) ?? null };
  }
  if (raw.type === "video") {
    return {
      ...raw,
      video: resolveVideoRef(raw.video, data.videoById) ?? null,
      posterImage: resolveMediaRef(raw.posterImage, data.mediaById) ?? null,
    };
  }
  return raw;
}

function findMissingSections(
  sections: Section[] | undefined,
  data: PreviewSectionDataMap,
): Section[] {
  if (!sections?.length) return [];
  const missing: Section[] = [];

  for (const section of sections) {
    const bg = Reflect.get(section, "background") as SectionBackgroundConfig | undefined;
    const bgMissing =
      (bg?.type === "image" && typeof bg.image === "number" && !data.mediaById[String(bg.image)]) ||
      (bg?.type === "video" &&
        ((typeof bg.video === "number" && !data.videoById[String(bg.video)]) ||
          (typeof bg.posterImage === "number" && !data.mediaById[String(bg.posterImage)])));

    if (bgMissing) {
      missing.push(section);
      continue;
    }

    switch (section.blockType) {
      case "hero":
      case "textMedia":
        if (typeof section.image === "number" && !data.mediaById[String(section.image)]) {
          missing.push(section);
        }
        break;
      case "featuredVideo":
        if (typeof section.video === "number" && !data.videoById[String(section.video)]) {
          missing.push(section);
        }
        break;
      case "videoRow":
        if (!(videoRowQueryKey(section) in data.videosByKey)) missing.push(section);
        break;
      case "announcements":
        if (!(announcementsQueryKey(section) in data.announcementsByKey)) missing.push(section);
        break;
      case "programs":
        if (!(programsQueryKey(section) in data.programsByKey)) missing.push(section);
        break;
      case "faq":
        if (!(faqQueryKey(section) in data.faqByKey)) missing.push(section);
        break;
      case "testimonials":
        if (!(testimonialsQueryKey(section) in data.testimonialsByKey)) missing.push(section);
        break;
      case "logoStrip":
        if (!(logoStripQueryKey(section) in data.logosByKey)) missing.push(section);
        break;
    }
  }

  return missing;
}

function PreviewBlock({
  section,
  sectionData,
  colourScheme,
  isLoading,
}: {
  section: Section;
  sectionData: PreviewSectionDataMap;
  colourScheme?: ColourScheme | null;
  isLoading: boolean;
}) {
  const rawBackground = (section as { background?: SectionBackgroundConfig | null }).background ?? null;
  const background = resolveBackgroundRefs(rawBackground, sectionData);

  switch (section.blockType) {
    case "hero":
      return (
        <HeroBlockView
          eyebrow={section.eyebrow}
          heading={section.heading}
          headingRich={section.headingRich}
          subheading={section.subheading}
          subheadingRich={section.subheadingRich}
          note={section.note}
          noteRich={section.noteRich}
          primaryLink={section.primaryLink}
          secondaryLink={section.secondaryLink}
          image={resolveMediaRef(section.image, sectionData.mediaById)}
          layout={section.layout}
          background={background}
          colourScheme={colourScheme}
        />
      );
    case "richText":
      return (
        <RichTextBlockView
          content={section.content}
          layout={section.layout}
          background={background}
          colourScheme={colourScheme}
        />
      );
    case "textMedia":
      return (
        <TextMediaBlockView
          heading={section.heading}
          content={section.content}
          image={resolveMediaRef(section.image, sectionData.mediaById)}
          imageSide={section.imageSide}
          layout={section.layout}
          background={background}
          colourScheme={colourScheme}
        />
      );
    case "featuredVideo":
      return (
        <FeaturedVideoBlockView
          video={resolveVideoRef(section.video, sectionData.videoById)}
          layout={section.layout}
          background={background}
          colourScheme={colourScheme}
        />
      );
    case "videoRow": {
      const key = videoRowQueryKey(section);
      const fetched = sectionData.videosByKey[key];
      const populatedFallback: Video[] =
        section.source === "selected"
          ? (section.videos ?? [])
              .flatMap((v) => {
                const video = populated(v);
                return video?._status === "published" ? [video] : [];
              })
              .slice(0, section.maxItems)
          : [];
      const videos = fetched ?? populatedFallback;
      const carousel = section as unknown as CarouselDisplayOptions;
      const emptyMessage =
        section.source === "category"
          ? numericId(section.category) === null
            ? "Select a category to preview its published videos."
            : "No published videos match the selected category yet."
          : "No published videos match the current selection.";

      return (
        <VideoRowBlockView
          title={section.title}
          description={(section as { description?: string | null }).description}
          cta={(section as { cta?: { label?: string | null; url?: string | null } | null }).cta}
          videos={videos}
          carousel={carousel}
          layout={section.layout}
          background={background}
          colourScheme={colourScheme}
          emptyStateMessage={emptyMessage}
          isLoading={isLoading && fetched === undefined}
        />
      );
    }
    case "announcements": {
      const key = announcementsQueryKey(section);
      const fetched = sectionData.announcementsByKey[key];
      const records = fetched ?? [];
      return (
        <AnnouncementsBlockView
          records={records}
          layout={section.layout}
          background={background}
          colourScheme={colourScheme}
          emptyStateMessage="No active published announcements are currently available."
          isLoading={isLoading && fetched === undefined}
        />
      );
    }
    case "programs": {
      const key = programsQueryKey(section);
      const fetched = sectionData.programsByKey[key];
      const populatedFallback =
        section.selection === "selected"
          ? (section.items ?? [])
              .flatMap((item) => {
                const value = populated(item.value);
                return value?._status === "published"
                  ? [value as Announcement | Event | Campaign | Course]
                  : [];
              })
              .slice(0, section.maxItems)
          : [];
      const records = fetched ?? populatedFallback;
      const title = section.title || PROGRAM_TITLES[section.programType];
      return (
        <ProgramsBlockView
          title={title}
          records={records}
          layout={section.layout}
          background={background}
          colourScheme={colourScheme}
          emptyStateMessage={`No published ${section.programType} match the current selection.`}
          isLoading={isLoading && fetched === undefined}
        />
      );
    }
    case "faq": {
      const key = faqQueryKey(section);
      const fetched = sectionData.faqByKey[key];
      const populatedFallback: Faq[] =
        section.selection === "selected"
          ? (section.items ?? [])
              .flatMap((v) => {
                const faq = populated(v);
                return faq?._status === "published" ? [faq] : [];
              })
              .slice(0, section.maxItems)
          : [];
      const items = fetched ?? populatedFallback;
      return (
        <FaqBlockView
          items={items}
          layout={section.layout}
          background={background}
          colourScheme={colourScheme}
          emptyStateMessage="No published FAQs match the selected placement or items."
          isLoading={isLoading && fetched === undefined}
        />
      );
    }
    case "testimonials": {
      const key = testimonialsQueryKey(section);
      const fetched = sectionData.testimonialsByKey[key];
      const populatedFallback: Testimonial[] =
        section.selection === "selected"
          ? (section.items ?? [])
              .flatMap((v) => {
                const item = populated(v);
                return item?._status === "published" && item.consentConfirmed ? [item] : [];
              })
              .slice(0, section.maxItems)
          : [];
      const items = fetched ?? populatedFallback;
      return (
        <TestimonialsBlockView
          title={section.title}
          items={items}
          layout={section.layout}
          background={background}
          colourScheme={colourScheme}
          emptyStateMessage="No published consent-confirmed testimonials match the current selection."
          isLoading={isLoading && fetched === undefined}
        />
      );
    }
    case "logoStrip": {
      const key = logoStripQueryKey(section);
      const fetched = sectionData.logosByKey[key];
      const populatedFallback: Logo[] = (section.logos ?? []).flatMap((item) => {
        const logo = populated(item);
        return logo?._status === "published" ? [logo] : [];
      });
      const items = fetched ?? populatedFallback;
      const carousel = section as unknown as CarouselDisplayOptions;
      return (
        <LogoStripBlockView
          title={section.title}
          items={items}
          carousel={carousel}
          layout={section.layout}
          background={background}
          colourScheme={colourScheme}
          emptyStateMessage="No published partner logos match the current selection."
          isLoading={isLoading && fetched === undefined}
        />
      );
    }
    case "schoolsPartners":
      return (
        <SchoolsPartnersBlockView
          heading={section.heading}
          description={section.description}
          benefits={section.benefits}
          link={section.link}
          layout={section.layout}
          background={background}
          colourScheme={colourScheme}
        />
      );
    case "newsletterCta":
      return (
        <NewsletterBlockView
          heading={section.heading}
          description={section.description}
          buttonLabel={section.buttonLabel}
          source="page_preview"
          layout={section.layout}
          background={background}
          colourScheme={colourScheme}
        />
      );
    case "contactForm":
      return (
        <ContactBlockView
          heading={section.heading}
          description={section.description}
          buttonLabel={section.buttonLabel}
          successMessage={section.successMessage}
          layout={section.layout}
          background={background}
          colourScheme={colourScheme}
        />
      );
    case "comingSoon":
      return (
        <ComingSoonBlockView
          heading={section.heading}
          description={section.description}
          showWaitlist={section.showWaitlist}
          layout={section.layout}
          background={background}
          colourScheme={colourScheme}
        />
      );
    case "ctaBanner":
      return (
        <WithWaveDivider divider={(section as { divider?: DividerConfig | null }).divider}>
          <CtaBannerBlockView
            heading={section.heading}
            headingRich={section.headingRich}
            text={section.text}
            textRich={section.textRich}
            link={section.link}
            layout={section.layout}
            background={background}
            colourScheme={colourScheme}
          />
        </WithWaveDivider>
      );
    case "marquee":
      return (
        <WithWaveDivider divider={(section as { divider?: DividerConfig | null }).divider}>
          <MarqueeBlockView
            separator={section.separator}
            items={section.items}
            layout={section.layout}
            background={background}
            colourScheme={colourScheme}
          />
        </WithWaveDivider>
      );
    case "stepsGrid":
      return (
        <WithWaveDivider divider={(section as { divider?: DividerConfig | null }).divider}>
          <StepsGridBlockView
            eyebrow={section.eyebrow}
            heading={section.heading}
            headingRich={section.headingRich}
            description={section.description}
            descriptionRich={section.descriptionRich}
            cards={section.cards}
            layout={section.layout}
            background={background}
            colourScheme={colourScheme}
          />
        </WithWaveDivider>
      );
    case "subjectsList":
      return (
        <WithWaveDivider divider={(section as { divider?: DividerConfig | null }).divider}>
          <SubjectsListBlockView
            eyebrow={section.eyebrow}
            heading={section.heading}
            headingRich={section.headingRich}
            description={section.description}
            descriptionRich={section.descriptionRich}
            cta={section.cta}
            items={section.items}
            layout={section.layout}
            background={background}
            colourScheme={colourScheme}
          />
        </WithWaveDivider>
      );
    case "mascotGrid":
      return (
        <WithWaveDivider divider={(section as { divider?: DividerConfig | null }).divider}>
          <MascotGridBlockView
            eyebrow={section.eyebrow}
            heading={section.heading}
            headingRich={section.headingRich}
            description={section.description}
            descriptionRich={section.descriptionRich}
            cards={section.cards?.map((card) => ({
              ...card,
              image: resolveMediaRef(card.image, sectionData.mediaById),
            }))}
            layout={section.layout}
            background={background}
            colourScheme={colourScheme}
          />
        </WithWaveDivider>
      );
    case "pathwayCards":
      return (
        <WithWaveDivider divider={(section as { divider?: DividerConfig | null }).divider}>
          <PathwayCardsBlockView
            eyebrow={section.eyebrow}
            heading={section.heading}
            headingRich={section.headingRich}
            description={section.description}
            descriptionRich={section.descriptionRich}
            footnote={section.footnote}
            cards={section.cards}
            layout={section.layout}
            background={background}
            colourScheme={colourScheme}
          />
        </WithWaveDivider>
      );
    case "pricingCards":
      return (
        <WithWaveDivider divider={(section as { divider?: DividerConfig | null }).divider}>
          <PricingCardsBlockView
            eyebrow={section.eyebrow}
            heading={section.heading}
            headingRich={section.headingRich}
            description={section.description}
            descriptionRich={section.descriptionRich}
            footnote={section.footnote}
            cards={section.cards}
            layout={section.layout}
            background={background}
            colourScheme={colourScheme}
          />
        </WithWaveDivider>
      );
    default:
      return null;
  }
}

export function LivePagePreview({
  initialData,
  initialSectionData = EMPTY_PREVIEW_SECTION_DATA,
  colourScheme,
  serverURL,
}: {
  initialData: { id?: number | string; title?: string; sections?: Sections };
  initialSectionData?: PreviewSectionDataMap;
  colourScheme?: ColourScheme | null;
  serverURL: string;
}) {
  const { data } = useLivePreview<{ id?: number | string; title?: string; sections?: Sections }>({
    initialData,
    serverURL,
    depth: 3,
  });

  const [sectionData, setSectionData] = useState<PreviewSectionDataMap>(initialSectionData);
  const [isLoading, setIsLoading] = useState(false);

  const missingSections = useMemo(
    () => findMissingSections(data.sections ?? undefined, sectionData),
    [data.sections, sectionData],
  );

  useEffect(() => {
    if (missingSections.length === 0) return;

    let active = true;
    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const res = await fetch("/api/preview/sections", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ sections: missingSections }),
        });
        if (!res.ok) return;
        const incoming = (await res.json()) as PreviewSectionDataMap;
        if (!active) return;
        setSectionData((prev) => ({
          videosByKey: { ...prev.videosByKey, ...incoming.videosByKey },
          announcementsByKey: { ...prev.announcementsByKey, ...incoming.announcementsByKey },
          programsByKey: { ...prev.programsByKey, ...incoming.programsByKey },
          faqByKey: { ...prev.faqByKey, ...incoming.faqByKey },
          testimonialsByKey: { ...prev.testimonialsByKey, ...incoming.testimonialsByKey },
          logosByKey: { ...prev.logosByKey, ...incoming.logosByKey },
          mediaById: { ...prev.mediaById, ...incoming.mediaById },
          videoById: { ...prev.videoById, ...incoming.videoById },
        }));
      } catch {
        // Keep existing preview data on transient error
      } finally {
        if (active) setIsLoading(false);
      }
    }, 150);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [missingSections]);

  const hasHero = data.sections?.some((section) => section.blockType === "hero") ?? false;
  return (
    <>
      <div className="sr-only">{data.title ? `Preview: ${data.title}` : "Live page preview"}</div>
      {!hasHero && data.title ? (
        <Container className="pt-12">
          <h1 className="text-4xl font-bold text-ink">{data.title}</h1>
        </Container>
      ) : null}
      {data.sections?.map((section, index) => (
        <div key={section.id ?? `${section.blockType}-${index}`} className="contents">
          <PreviewBlock
            section={section}
            sectionData={sectionData}
            colourScheme={colourScheme}
            isLoading={isLoading}
          />
        </div>
      ))}
    </>
  );
}

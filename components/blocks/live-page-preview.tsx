"use client";

import { useLivePreview } from "@payloadcms/live-preview-react";
import { Container } from "@/components/ui/Container";
import { Card, CardContent } from "@/components/ui/card";
import { SectionShell } from "@/components/blocks/section-shell";
import { cn } from "@/lib/cn";
import { resolveFlexJustify } from "@/lib/design/section-layout";
import type { SectionBackgroundConfig } from "@/lib/design/section-background";
import type { Announcement, Campaign, Course, Event, Home, Page } from "@/payload-types";
import { mediaSrc } from "@/lib/cms/media-url";
import {
  ComingSoonBlockView,
  ContactBlockView,
  CtaBannerBlockView,
  FeaturedVideoBlockView,
  HeroBlockView,
  NewsletterBlockView,
  ProgramCardsPresentation,
  RichTextBlockView,
  RichText,
  SchoolsPartnersBlockView,
  TextMediaBlockView,
  VideoCardPresentation,
  populated,
} from "@/components/blocks/section-presentation";

type Sections = Page["sections"] | Home["sections"];
type Section = NonNullable<Sections>[number];

function PreviewBlock({ section }: { section: Section }) {
  const background = (section as { background?: SectionBackgroundConfig | null }).background ?? null;
  switch (section.blockType) {
    case "hero":
      return (
        <HeroBlockView
          eyebrow={section.eyebrow}
          heading={section.heading}
          subheading={section.subheading}
          primaryLink={section.primaryLink}
          secondaryLink={section.secondaryLink}
          image={section.image}
          layout={section.layout}
          background={background}
        />
      );
    case "richText":
      return <RichTextBlockView content={section.content} layout={section.layout} background={background} />;
    case "textMedia":
      return (
        <TextMediaBlockView
          heading={section.heading}
          content={section.content}
          image={section.image}
          imageSide={section.imageSide}
          layout={section.layout}
          background={background}
        />
      );
    case "featuredVideo":
      return <FeaturedVideoBlockView video={section.video} layout={section.layout} background={background} />;
    case "videoRow": {
      const videos = (section.videos ?? [])
        .flatMap((value) => {
          const video = populated(value);
          return video?._status === "published" ? [video] : [];
        })
        .slice(0, section.maxItems);
      return (
        <SectionShell layout={section.layout} background={background} defaultPadding="standard" containerClassName="space-y-6">
          <h2 className="text-3xl font-bold text-ink">{section.title}</h2>
          {section.source === "category" ? (
            <p className="text-muted">Published videos from the selected category appear here.</p>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {videos.map((video) => (
                <VideoCardPresentation key={video.id} video={video} />
              ))}
            </div>
          )}
        </SectionShell>
      );
    }
    case "announcements":
      return (
        <SectionShell layout={section.layout} background={background} defaultPadding="standard" containerClassName="space-y-6">
          <h2 className="text-3xl font-bold text-ink">Announcements</h2>
          <p className="text-muted">Active published announcements appear here.</p>
        </SectionShell>
      );
    case "programs": {
      const items = (section.items ?? [])
        .flatMap((item) => {
          const value = populated(item.value);
          return value?._status === "published" ? [value as Announcement | Event | Campaign | Course] : [];
        })
        .slice(0, section.maxItems);
      return (
        <SectionShell layout={section.layout} background={background} defaultPadding="standard" containerClassName="space-y-6">
          <h2 className="text-3xl font-bold text-ink">{section.title || "Programs"}</h2>
          {section.selection === "upcoming" ? (
            <p className="text-muted">Upcoming published entries appear here.</p>
          ) : (
            <ProgramCardsPresentation records={items} />
          )}
        </SectionShell>
      );
    }
    case "faq": {
      const items = (section.items ?? [])
        .flatMap((value) => {
          const faq = populated(value);
          return faq?._status === "published" ? [faq] : [];
        })
        .slice(0, section.maxItems);
      return (
        <SectionShell layout={section.layout} background={background} defaultPadding="standard" containerClassName="max-w-3xl space-y-5">
          <h2 className="text-3xl font-bold text-ink">Frequently asked questions</h2>
          {section.selection === "placement" ? (
            <p className="text-muted">Published FAQs for the selected placements appear here.</p>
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
    case "testimonials": {
      const items = (section.items ?? [])
        .flatMap((value) => {
          const item = populated(value);
          return item?._status === "published" && item.consentConfirmed ? [item] : [];
        })
        .slice(0, section.maxItems);
      return (
        <SectionShell layout={section.layout} background={background} defaultPadding="standard" tone="soft" containerClassName="space-y-6">
          <h2 className="text-3xl font-bold text-ink">{section.title || "Testimonials"}</h2>
          {section.selection === "all" ? (
            <p className="text-muted">Published consent-confirmed testimonials appear here.</p>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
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
    case "logoStrip": {
      const items = (section.logos ?? []).flatMap((item) => {
        const logo = populated(item);
        return logo?._status === "published" ? [logo] : [];
      });
      return (
        <SectionShell layout={section.layout} background={background} defaultPadding="compact" containerClassName="space-y-5">
          <h2 className={cn("text-2xl font-bold text-ink", section.layout?.textAlign ? "" : "text-center")}>
            {section.title || "Partner logos"}
          </h2>
          {items.length ? (
            <ul className={cn("flex flex-wrap items-center gap-8", resolveFlexJustify(section.layout?.textAlign) || "justify-center")}>
              {items.map((item) => {
                const logo = populated(item.logo);
                const logoSrc = mediaSrc(logo?.url);
                if (!logoSrc) return null;
                return (
                  <li key={item.id}>
                    <img src={logoSrc} alt={logo?.altText ?? item.name} className="max-h-16 w-auto object-contain" />
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className={cn("text-muted", section.layout?.textAlign ? "" : "text-center")}>Published partner logos appear here.</p>
          )}
        </SectionShell>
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
        />
      );
    case "ctaBanner":
      return (
        <CtaBannerBlockView
          heading={section.heading}
          text={section.text}
          link={section.link}
          layout={section.layout}
          background={background}
        />
      );
    default:
      return null;
  }
}

export function LivePagePreview({
  initialData,
  serverURL,
}: {
  initialData: { id?: number | string; title?: string; sections?: Sections };
  serverURL: string;
}) {
  const { data } = useLivePreview<{ id?: number | string; title?: string; sections?: Sections }>({
    initialData,
    serverURL,
    depth: 3,
  });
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
          <PreviewBlock section={section} />
        </div>
      ))}
    </>
  );
}

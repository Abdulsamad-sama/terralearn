import Image from "next/image";
import type { ReactNode } from "react";
import { getPayload } from "payload";
import type { Where } from "payload";
import { Container } from "@/components/ui/Container";
import { Card, CardContent } from "@/components/ui/card";
import { SectionShell } from "@/components/blocks/section-shell";
import { SectionHeader } from "@/components/blocks/section-header";
import { ContentCarousel } from "@/components/ui/content-carousel";
import { cn } from "@/lib/cn";
import {
  resolveColumnsGrid,
  resolveFlexJustify,
  resolveGap,
  resolveJustifyContent,
} from "@/lib/design/section-layout";
import config from "@/payload.config";
import type { Announcement, Campaign, Course, Event, Faq, Home, Logo, Page, Testimonial, Video } from "@/payload-types";
import { mediaSrc } from "@/lib/cms/media-url";
import { populated } from "@/components/blocks/section-helpers";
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
} from "@/components/blocks/section-presentation";

type PageBlock = NonNullable<Page["sections"] | Home["sections"]>[number];
type PageBlockType = PageBlock["blockType"];
type BlockOf<T extends PageBlockType> = Extract<PageBlock, { blockType: T }>;
type RenderBlock<T extends PageBlockType> = (block: BlockOf<T>) => ReactNode | Promise<ReactNode>;

function renderHero(block: BlockOf<"hero">) {
  return (
    <HeroBlockView
      eyebrow={block.eyebrow}
      heading={block.heading}
      subheading={block.subheading}
      primaryLink={block.primaryLink}
      secondaryLink={block.secondaryLink}
      image={block.image}
      layout={block.layout}
    />
  );
}

function renderRichTextBlock(block: BlockOf<"richText">) {
  return <RichTextBlockView content={block.content} layout={block.layout} />;
}

function renderTextMedia(block: BlockOf<"textMedia">) {
  return (
    <TextMediaBlockView
      heading={block.heading}
      content={block.content}
      image={block.image}
      imageSide={block.imageSide}
      layout={block.layout}
    />
  );
}

function renderFeaturedVideo(block: BlockOf<"featuredVideo">) {
  return <FeaturedVideoBlockView video={block.video} layout={block.layout} />;
}

async function renderVideoRow(block: BlockOf<"videoRow">) {
  let videos: Video[] = [];
  if (block.source === "selected") {
    videos = (block.videos ?? []).flatMap((item) => {
      const video = populated(item);
      return video?._status === "published" ? [video] : [];
    });
  } else {
    const category = populated(block.category);
    if (!category || category._status !== "published") return null;
    const payload = await getPayload({ config });
    const rows = await payload.find({
      collection: "videos",
      where: { and: [{ _status: { equals: "published" } }, { categories: { contains: category.id } }] },
      sort: "sortOrder",
      limit: block.maxItems,
      depth: 2,
      overrideAccess: false,
    });
    videos = rows.docs;
  }
  videos = videos.slice(0, block.maxItems);
  if (!videos.length) return null;

  const isCarousel = (block as unknown as { displayMode?: string }).displayMode === "carousel";
  const carouselCfg = block as unknown as {
    showDots?: boolean;
    showArrows?: boolean;
    loop?: boolean;
    autoplay?: boolean;
    autoplayInterval?: string;
  };

  return (
    <SectionShell layout={block.layout} defaultPadding="standard" containerClassName="space-y-6">
      <SectionHeader
        title={block.title}
        description={(block as { description?: string | null }).description}
        cta={(block as { cta?: { label?: string | null; url?: string | null } | null }).cta}
        layout={block.layout}
      />
      {isCarousel ? (
        <ContentCarousel
          loop={Boolean(carouselCfg.loop)}
          autoplay={Boolean(carouselCfg.autoplay)}
          autoplayInterval={carouselCfg.autoplayInterval ? Number(carouselCfg.autoplayInterval) * 1000 : 5000}
          showDots={carouselCfg.showDots ?? true}
          showArrows={carouselCfg.showArrows ?? true}
          ariaLabel={block.title}
        >
          {videos.map((video) => (
            <VideoCardPresentation key={video.id} video={video} />
          ))}
        </ContentCarousel>
      ) : (
        <div
          className={cn(
            "grid",
            resolveGap(block.layout?.gap) || "gap-5",
            resolveColumnsGrid(block.layout?.columns, "sm:grid-cols-2 lg:grid-cols-3"),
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

function activeProgramWhere(): Where {
  const now = new Date().toISOString();
  return {
    and: [
      { _status: { equals: "published" } },
      { or: [{ startsAt: { less_than_equal: now } }, { startsAt: { exists: false } }] },
      { or: [{ endsAt: { greater_than_equal: now } }, { endsAt: { exists: false } }] },
    ],
  };
}

async function renderAnnouncements(block: BlockOf<"announcements">) {
  try {
    const payload = await getPayload({ config });
    const rows = await payload.find({
      collection: "announcements",
      where: activeProgramWhere(),
      sort: "-startsAt",
      limit: block.maxItems,
      depth: 2,
      overrideAccess: false,
    });
    if (!rows.docs.length) return null;
    return (
      <SectionShell layout={block.layout} defaultPadding="standard" containerClassName="space-y-6">
        <h2 className="text-3xl font-bold text-ink">Announcements</h2>
        <ProgramCardsPresentation records={rows.docs} />
      </SectionShell>
    );
  } catch (error) {
    console.error("Could not render announcements block.", error);
    return null;
  }
}

async function renderPrograms(block: BlockOf<"programs">) {
  try {
    const payload = await getPayload({ config });
    const collection = block.programType;
    let records: (Announcement | Event | Campaign | Course)[] = [];
    if (block.selection === "selected") {
      records = (block.items ?? []).flatMap((item) => {
        const record = populated(item.value);
        return record?._status === "published" && item.relationTo === collection ? [record] : [];
      });
    } else if (collection === "courses") {
      const result = await payload.find({
        collection: "courses",
        where: { _status: { equals: "published" } },
        sort: "-updatedAt",
        limit: block.maxItems,
        depth: 2,
        overrideAccess: false,
      });
      records = result.docs;
    } else {
      const result = await payload.find({
        collection,
        where: activeProgramWhere(),
        sort: "startsAt",
        limit: block.maxItems,
        depth: 2,
        overrideAccess: false,
      });
      records = result.docs;
    }
    const titles = {
      events: "Upcoming events",
      campaigns: "Campaigns",
      announcements: "Announcements",
      courses: "Courses",
    } satisfies Record<typeof collection, string>;
    const limited = records.slice(0, block.maxItems);
    if (!limited.length) return null;
    return (
      <SectionShell layout={block.layout} defaultPadding="standard" containerClassName="space-y-6">
        <h2 className="text-3xl font-bold text-ink">{block.title || titles[collection]}</h2>
        <ProgramCardsPresentation records={limited} />
      </SectionShell>
    );
  } catch (error) {
    console.error("Could not render programs block.", error);
    return null;
  }
}

async function renderFaq(block: BlockOf<"faq">) {
  try {
    const payload = await getPayload({ config });
    let items: Faq[] = [];
    if (block.selection === "selected") {
      items = (block.items ?? []).flatMap((item) => {
        const faq = populated(item);
        return faq?._status === "published" ? [faq] : [];
      });
    } else if (block.placement?.length) {
      const result = await payload.find({
        collection: "faq",
        where: { and: [{ _status: { equals: "published" } }, { placement: { in: block.placement } }] },
        sort: "sortOrder",
        limit: block.maxItems,
        depth: 2,
        overrideAccess: false,
      });
      items = result.docs;
    }
    items = items.slice(0, block.maxItems);
    if (!items.length) return null;
    return (
      <SectionShell layout={block.layout} defaultPadding="standard" containerClassName="max-w-3xl space-y-5">
        <h2 className="text-3xl font-bold text-ink">Frequently asked questions</h2>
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
      </SectionShell>
    );
  } catch (error) {
    console.error("Could not render FAQ block.", error);
    return null;
  }
}

async function renderTestimonials(block: BlockOf<"testimonials">) {
  try {
    const payload = await getPayload({ config });
    let items: Testimonial[] = [];
    if (block.selection === "selected") {
      items = (block.items ?? []).flatMap((item) => {
        const testimonial = populated(item);
        return testimonial?._status === "published" && testimonial.consentConfirmed ? [testimonial] : [];
      });
    } else {
      const result = await payload.find({
        collection: "testimonials",
        where: { and: [{ _status: { equals: "published" } }, { consentConfirmed: { equals: true } }] },
        sort: "sortOrder",
        limit: block.maxItems,
        depth: 2,
        overrideAccess: false,
      });
      items = result.docs;
    }
    items = items.slice(0, block.maxItems);
    if (!items.length) return null;
    return (
      <SectionShell layout={block.layout} defaultPadding="standard" tone="soft" containerClassName="space-y-6">
        {block.title ? <h2 className="text-3xl font-bold text-ink">{block.title}</h2> : null}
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
      </SectionShell>
    );
  } catch (error) {
    console.error("Could not render testimonials block.", error);
    return null;
  }
}

async function renderLogoStrip(block: BlockOf<"logoStrip">) {
  try {
    const payload = await getPayload({ config });
    let items: Logo[] = (block.logos ?? []).flatMap((item) => {
      const logo = populated(item);
      return logo?._status === "published" ? [logo] : [];
    });
    if (!items.length && block.showAll) {
      const result = await payload.find({
        collection: "logos",
        where: { _status: { equals: "published" } },
        sort: "sortOrder",
        limit: 50,
        depth: 2,
        overrideAccess: false,
      });
      items = result.docs;
    }
    if (!items.length) return null;

    const isCarousel = (block as unknown as { displayMode?: string }).displayMode === "carousel";
    const carouselCfg = block as unknown as {
      showDots?: boolean;
      showArrows?: boolean;
      loop?: boolean;
      autoplay?: boolean;
      autoplayInterval?: string;
    };

    return (
      <SectionShell layout={block.layout} defaultPadding="compact" containerClassName="space-y-5">
        {block.title ? (
          <h2 className={cn("text-2xl font-bold text-ink", block.layout?.textAlign ? "" : "text-center")}>
            {block.title}
          </h2>
        ) : null}
        {isCarousel ? (
          <ContentCarousel
            loop={Boolean(carouselCfg.loop)}
            autoplay={Boolean(carouselCfg.autoplay)}
            autoplayInterval={carouselCfg.autoplayInterval ? Number(carouselCfg.autoplayInterval) * 1000 : 5000}
            showDots={carouselCfg.showDots ?? true}
            showArrows={carouselCfg.showArrows ?? true}
            itemClassName="basis-1/2 sm:basis-1/3 md:basis-1/4 lg:basis-1/6 flex items-center justify-center p-4"
            ariaLabel={block.title || "Partner logos"}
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
              resolveGap(block.layout?.gap) || "gap-8",
              resolveJustifyContent(block.layout?.justifyContent) ||
                resolveFlexJustify(block.layout?.textAlign) ||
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
  } catch (error) {
    console.error("Could not render logo strip block.", error);
    return null;
  }
}

function renderSchoolsPartners(block: BlockOf<"schoolsPartners">) {
  return (
    <SchoolsPartnersBlockView
      heading={block.heading}
      description={block.description}
      benefits={block.benefits}
      link={block.link}
      layout={block.layout}
    />
  );
}

function renderNewsletter(block: BlockOf<"newsletterCta">) {
  return (
    <NewsletterBlockView
      heading={block.heading}
      description={block.description}
      buttonLabel={block.buttonLabel}
      source="page_section"
      layout={block.layout}
    />
  );
}

function renderContact(block: BlockOf<"contactForm">) {
  return (
    <ContactBlockView
      heading={block.heading}
      description={block.description}
      buttonLabel={block.buttonLabel}
      successMessage={block.successMessage}
      layout={block.layout}
    />
  );
}

function renderComingSoon(block: BlockOf<"comingSoon">) {
  return (
    <ComingSoonBlockView
      heading={block.heading}
      description={block.description}
      showWaitlist={block.showWaitlist}
      layout={block.layout}
    />
  );
}

function renderCtaBanner(block: BlockOf<"ctaBanner">) {
  return <CtaBannerBlockView heading={block.heading} text={block.text} link={block.link} layout={block.layout} />;
}

const renderers = {
  hero: renderHero,
  richText: renderRichTextBlock,
  textMedia: renderTextMedia,
  featuredVideo: renderFeaturedVideo,
  videoRow: renderVideoRow,
  announcements: renderAnnouncements,
  programs: renderPrograms,
  faq: renderFaq,
  testimonials: renderTestimonials,
  logoStrip: renderLogoStrip,
  schoolsPartners: renderSchoolsPartners,
  newsletterCta: renderNewsletter,
  contactForm: renderContact,
  comingSoon: renderComingSoon,
  ctaBanner: renderCtaBanner,
} satisfies { [T in PageBlockType]: RenderBlock<T> };

function renderBlock(section: PageBlock): ReactNode | Promise<ReactNode> {
  switch (section.blockType) {
    case "hero": return renderers.hero(section);
    case "richText": return renderers.richText(section);
    case "textMedia": return renderers.textMedia(section);
    case "featuredVideo": return renderers.featuredVideo(section);
    case "videoRow": return renderers.videoRow(section);
    case "announcements": return renderers.announcements(section);
    case "programs": return renderers.programs(section);
    case "faq": return renderers.faq(section);
    case "testimonials": return renderers.testimonials(section);
    case "logoStrip": return renderers.logoStrip(section);
    case "schoolsPartners": return renderers.schoolsPartners(section);
    case "newsletterCta": return renderers.newsletterCta(section);
    case "contactForm": return renderers.contactForm(section);
    case "comingSoon": return renderers.comingSoon(section);
    case "ctaBanner": return renderers.ctaBanner(section);
    default: return null;
  }
}

export async function PageSectionRenderer({
  sections,
  fallbackTitle,
}: {
  sections: Page["sections"] | Home["sections"];
  fallbackTitle?: string;
}) {
  if (!sections?.length) return fallbackTitle ? <Container className="py-16"><h1 className="text-4xl font-bold text-ink">{fallbackTitle}</h1></Container> : null;
  const hasHero = sections.some((section) => section.blockType === "hero");
  const output: ReactNode[] = [];
  if (!hasHero && fallbackTitle) output.push(<Container key="page-title" className="pt-12"><h1 className="text-4xl font-bold text-ink">{fallbackTitle}</h1></Container>);
  for (const [index, section] of sections.entries()) {
    const rendered = await renderBlock(section);
    if (rendered) output.push(<div key={section.id ?? `${section.blockType}-${index}`} className={cn("contents")}>{rendered}</div>);
  }
  return <>{output}</>;
}

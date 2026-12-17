import type { ReactNode } from "react";
import { getPayload } from "payload";
import type { Where } from "payload";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/cn";
import {
  DEFAULT_COLOUR_SCHEME,
  normalizeHexColor,
  resolveThemeColourHex,
  type ColourScheme,
} from "@/lib/design/colour-scheme";
import type { SectionBackgroundConfig } from "@/lib/design/section-background";
import { getSiteSettings } from "@/lib/settings";
import config from "@/payload.config";
import type { Announcement, Campaign, Course, Event, Faq, Home, Logo, Page, Testimonial, Video } from "@/payload-types";
import { populated } from "@/components/blocks/section-helpers";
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

type PageBlock = NonNullable<Page["sections"] | Home["sections"]>[number];
type PageBlockType = PageBlock["blockType"];
type BlockOf<T extends PageBlockType> = Extract<PageBlock, { blockType: T }>;
type RenderBlock<T extends PageBlockType> = (
  block: BlockOf<T>,
  colourScheme: ColourScheme,
) => ReactNode | Promise<ReactNode>;

function blockBackground(block: object): SectionBackgroundConfig | null {
  const bg = Reflect.get(block, "background");
  return (bg as SectionBackgroundConfig | null | undefined) ?? null;
}

function renderHero(block: BlockOf<"hero">, colourScheme: ColourScheme) {
  return (
    <HeroBlockView
      eyebrow={block.eyebrow}
      heading={block.heading}
      headingRich={block.headingRich}
      subheading={block.subheading}
      subheadingRich={block.subheadingRich}
      note={block.note}
      noteRich={block.noteRich}
      primaryLink={block.primaryLink}
      secondaryLink={block.secondaryLink}
      image={block.image}
      layout={block.layout}
      background={blockBackground(block)}
      colourScheme={colourScheme}
    />
  );
}

function renderRichTextBlock(block: BlockOf<"richText">, colourScheme: ColourScheme) {
  return (
    <RichTextBlockView
      content={block.content}
      layout={block.layout}
      background={blockBackground(block)}
      colourScheme={colourScheme}
    />
  );
}

function renderTextMedia(block: BlockOf<"textMedia">, colourScheme: ColourScheme) {
  return (
    <TextMediaBlockView
      heading={block.heading}
      content={block.content}
      image={block.image}
      imageSide={block.imageSide}
      layout={block.layout}
      background={blockBackground(block)}
      colourScheme={colourScheme}
    />
  );
}

function renderFeaturedVideo(block: BlockOf<"featuredVideo">, colourScheme: ColourScheme) {
  return (
    <FeaturedVideoBlockView
      video={block.video}
      layout={block.layout}
      background={blockBackground(block)}
      colourScheme={colourScheme}
    />
  );
}

async function renderVideoRow(block: BlockOf<"videoRow">, colourScheme: ColourScheme) {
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

  return (
    <VideoRowBlockView
      title={block.title}
      description={(block as { description?: string | null }).description}
      cta={(block as { cta?: { label?: string | null; url?: string | null } | null }).cta}
      videos={videos}
      carousel={block as unknown as CarouselDisplayOptions}
      layout={block.layout}
      background={blockBackground(block)}
      colourScheme={colourScheme}
    />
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

async function renderAnnouncements(block: BlockOf<"announcements">, colourScheme: ColourScheme) {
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
      <AnnouncementsBlockView
        records={rows.docs}
        layout={block.layout}
        background={blockBackground(block)}
        colourScheme={colourScheme}
      />
    );
  } catch (error) {
    console.error("Could not render announcements block.", error);
    return null;
  }
}

async function renderPrograms(block: BlockOf<"programs">, colourScheme: ColourScheme) {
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
      <ProgramsBlockView
        title={block.title || titles[collection]}
        records={limited}
        layout={block.layout}
        background={blockBackground(block)}
        colourScheme={colourScheme}
      />
    );
  } catch (error) {
    console.error("Could not render programs block.", error);
    return null;
  }
}

async function renderFaq(block: BlockOf<"faq">, colourScheme: ColourScheme) {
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
      <FaqBlockView
        items={items}
        layout={block.layout}
        background={blockBackground(block)}
        colourScheme={colourScheme}
      />
    );
  } catch (error) {
    console.error("Could not render FAQ block.", error);
    return null;
  }
}

async function renderTestimonials(block: BlockOf<"testimonials">, colourScheme: ColourScheme) {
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
      <TestimonialsBlockView
        title={block.title}
        items={items}
        layout={block.layout}
        background={blockBackground(block)}
        colourScheme={colourScheme}
      />
    );
  } catch (error) {
    console.error("Could not render testimonials block.", error);
    return null;
  }
}

async function renderLogoStrip(block: BlockOf<"logoStrip">, colourScheme: ColourScheme) {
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
    return (
      <LogoStripBlockView
        title={block.title}
        items={items}
        carousel={block as unknown as CarouselDisplayOptions}
        layout={block.layout}
        background={blockBackground(block)}
        colourScheme={colourScheme}
      />
    );
  } catch (error) {
    console.error("Could not render logo strip block.", error);
    return null;
  }
}

function renderSchoolsPartners(block: BlockOf<"schoolsPartners">, colourScheme: ColourScheme) {
  return (
    <SchoolsPartnersBlockView
      heading={block.heading}
      description={block.description}
      benefits={block.benefits}
      link={block.link}
      layout={block.layout}
      background={blockBackground(block)}
      colourScheme={colourScheme}
    />
  );
}

function renderNewsletter(block: BlockOf<"newsletterCta">, colourScheme: ColourScheme) {
  return (
    <NewsletterBlockView
      heading={block.heading}
      description={block.description}
      buttonLabel={block.buttonLabel}
      source="page_section"
      layout={block.layout}
      background={blockBackground(block)}
      colourScheme={colourScheme}
    />
  );
}

function renderContact(block: BlockOf<"contactForm">, colourScheme: ColourScheme) {
  return (
    <ContactBlockView
      heading={block.heading}
      description={block.description}
      buttonLabel={block.buttonLabel}
      successMessage={block.successMessage}
      layout={block.layout}
      background={blockBackground(block)}
      colourScheme={colourScheme}
    />
  );
}

function renderComingSoon(block: BlockOf<"comingSoon">, colourScheme: ColourScheme) {
  return (
    <ComingSoonBlockView
      heading={block.heading}
      description={block.description}
      showWaitlist={block.showWaitlist}
      layout={block.layout}
      background={blockBackground(block)}
      colourScheme={colourScheme}
    />
  );
}

function renderCtaBanner(block: BlockOf<"ctaBanner">, colourScheme: ColourScheme) {
  return (
    <CtaBannerBlockView
      heading={block.heading}
      headingRich={block.headingRich}
      text={block.text}
      textRich={block.textRich}
      link={block.link}
      layout={block.layout}
      background={blockBackground(block)}
      colourScheme={colourScheme}
    />
  );
}

function renderMarquee(block: BlockOf<"marquee">, colourScheme: ColourScheme) {
  return (
    <MarqueeBlockView
      separator={block.separator}
      items={block.items}
      layout={block.layout}
      background={blockBackground(block)}
      colourScheme={colourScheme}
    />
  );
}

function renderStepsGrid(block: BlockOf<"stepsGrid">, colourScheme: ColourScheme) {
  return (
    <StepsGridBlockView
      eyebrow={block.eyebrow}
      heading={block.heading}
      headingRich={block.headingRich}
      description={block.description}
      descriptionRich={block.descriptionRich}
      cards={block.cards}
      layout={block.layout}
      background={blockBackground(block)}
      colourScheme={colourScheme}
    />
  );
}

function renderSubjectsList(block: BlockOf<"subjectsList">, colourScheme: ColourScheme) {
  return (
    <SubjectsListBlockView
      eyebrow={block.eyebrow}
      heading={block.heading}
      headingRich={block.headingRich}
      description={block.description}
      descriptionRich={block.descriptionRich}
      cta={block.cta}
      items={block.items}
      layout={block.layout}
      background={blockBackground(block)}
      colourScheme={colourScheme}
    />
  );
}

function renderMascotGrid(block: BlockOf<"mascotGrid">, colourScheme: ColourScheme) {
  return (
    <MascotGridBlockView
      eyebrow={block.eyebrow}
      heading={block.heading}
      headingRich={block.headingRich}
      description={block.description}
      descriptionRich={block.descriptionRich}
      cards={block.cards}
      layout={block.layout}
      background={blockBackground(block)}
      colourScheme={colourScheme}
    />
  );
}

function renderPathwayCards(block: BlockOf<"pathwayCards">, colourScheme: ColourScheme) {
  return (
    <PathwayCardsBlockView
      eyebrow={block.eyebrow}
      heading={block.heading}
      headingRich={block.headingRich}
      description={block.description}
      descriptionRich={block.descriptionRich}
      footnote={block.footnote}
      cards={block.cards}
      layout={block.layout}
      background={blockBackground(block)}
      colourScheme={colourScheme}
    />
  );
}

function renderPricingCards(block: BlockOf<"pricingCards">, colourScheme: ColourScheme) {
  return (
    <PricingCardsBlockView
      eyebrow={block.eyebrow}
      heading={block.heading}
      headingRich={block.headingRich}
      description={block.description}
      descriptionRich={block.descriptionRich}
      footnote={block.footnote}
      cards={block.cards}
      layout={block.layout}
      background={blockBackground(block)}
      colourScheme={colourScheme}
    />
  );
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
  marquee: renderMarquee,
  stepsGrid: renderStepsGrid,
  subjectsList: renderSubjectsList,
  mascotGrid: renderMascotGrid,
  pathwayCards: renderPathwayCards,
  pricingCards: renderPricingCards,
} satisfies { [T in PageBlockType]: RenderBlock<T> };

function renderBlockContent(section: PageBlock, colourScheme: ColourScheme): ReactNode | Promise<ReactNode> {
  switch (section.blockType) {
    case "hero": return renderers.hero(section, colourScheme);
    case "richText": return renderers.richText(section, colourScheme);
    case "textMedia": return renderers.textMedia(section, colourScheme);
    case "featuredVideo": return renderers.featuredVideo(section, colourScheme);
    case "videoRow": return renderers.videoRow(section, colourScheme);
    case "announcements": return renderers.announcements(section, colourScheme);
    case "programs": return renderers.programs(section, colourScheme);
    case "faq": return renderers.faq(section, colourScheme);
    case "testimonials": return renderers.testimonials(section, colourScheme);
    case "logoStrip": return renderers.logoStrip(section, colourScheme);
    case "schoolsPartners": return renderers.schoolsPartners(section, colourScheme);
    case "newsletterCta": return renderers.newsletterCta(section, colourScheme);
    case "contactForm": return renderers.contactForm(section, colourScheme);
    case "comingSoon": return renderers.comingSoon(section, colourScheme);
    case "ctaBanner": return renderers.ctaBanner(section, colourScheme);
    case "marquee": return renderers.marquee(section, colourScheme);
    case "stepsGrid": return renderers.stepsGrid(section, colourScheme);
    case "subjectsList": return renderers.subjectsList(section, colourScheme);
    case "mascotGrid": return renderers.mascotGrid(section, colourScheme);
    case "pathwayCards": return renderers.pathwayCards(section, colourScheme);
    case "pricingCards": return renderers.pricingCards(section, colourScheme);
    default: return null;
  }
}

function resolveSectionSurfaceHex(
  section: PageBlock | undefined,
  colourScheme: ColourScheme,
): string {
  const paperHex = colourScheme.background.hex || "#fffdf7";
  if (!section) return paperHex;

  const bg = blockBackground(section);
  if (bg?.type === "image" || bg?.type === "video") {
    return paperHex;
  }
  if (bg?.type === "theme") {
    return resolveThemeColourHex(bg.themeColor, colourScheme) ?? paperHex;
  }
  if (bg?.type === "custom") {
    return normalizeHexColor(bg.customColor) ?? paperHex;
  }
  if (section.blockType === "hero") return colourScheme.lightBackground.hex || "#e7f5f6";
  if (section.blockType === "marquee") return colourScheme.secondary.hex || "#f6c94c";
  return paperHex;
}

function resolveAutoDivider(
  sections: readonly PageBlock[],
  index: number,
  divider: DividerConfig | null | undefined,
  colourScheme: ColourScheme,
): DividerConfig | null | undefined {
  if (!divider || (divider.position !== "top" && divider.position !== "bottom")) {
    return divider;
  }
  if (divider.colour && divider.colour !== "auto") {
    return divider;
  }

  let resolvedHex: string;
  if (divider.position === "bottom") {
    resolvedHex =
      index === sections.length - 1
        ? colourScheme.darkBackground.hex || "#15353b"
        : resolveSectionSurfaceHex(sections[index + 1], colourScheme);
  } else {
    resolvedHex =
      index === 0
        ? colourScheme.background.hex || "#fffdf7"
        : resolveSectionSurfaceHex(sections[index - 1], colourScheme);
  }

  return {
    ...divider,
    colour: "auto",
    resolvedHex,
  };
}

async function renderBlock(
  section: PageBlock,
  sections: readonly PageBlock[],
  index: number,
  colourScheme: ColourScheme,
): Promise<ReactNode> {
  const content = await renderBlockContent(section, colourScheme);
  if (!content) return null;
  const rawDivider = (section as { divider?: DividerConfig | null }).divider;
  const divider = resolveAutoDivider(sections, index, rawDivider, colourScheme);
  return <WithWaveDivider divider={divider}>{content}</WithWaveDivider>;
}

export async function PageSectionRenderer({
  sections,
  fallbackTitle,
}: {
  sections: Page["sections"] | Home["sections"];
  fallbackTitle?: string;
}) {
  if (!sections?.length) return fallbackTitle ? <Container className="py-16"><h1 className="text-4xl font-bold text-ink">{fallbackTitle}</h1></Container> : null;
  const needsThemeScheme = sections.some(
    (section) => blockBackground(section as { background?: unknown })?.type === "theme",
  );
  let colourScheme: ColourScheme = DEFAULT_COLOUR_SCHEME;
  if (needsThemeScheme) {
    try {
      const settings = await getSiteSettings();
      colourScheme = settings.colourScheme;
    } catch {
      colourScheme = DEFAULT_COLOUR_SCHEME;
    }
  }
  const hasHero = sections.some((section) => section.blockType === "hero");
  const output: ReactNode[] = [];
  if (!hasHero && fallbackTitle) output.push(<Container key="page-title" className="pt-12"><h1 className="text-4xl font-bold text-ink">{fallbackTitle}</h1></Container>);
  for (const [index, section] of sections.entries()) {
    const rendered = await renderBlock(section, sections, index, colourScheme);
    if (rendered) output.push(<div key={section.id ?? `${section.blockType}-${index}`} className={cn("contents")}>{rendered}</div>);
  }
  return <>{output}</>;
}

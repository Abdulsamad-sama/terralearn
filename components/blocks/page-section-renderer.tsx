import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { getPayload } from "payload";
import type { Where } from "payload";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button-variants";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { InquiryForm } from "@/components/inquiry-form";
import { NewsletterForm } from "@/components/newsletter-form";
import { WaitlistForm } from "@/components/waitlist-form";
import { VideoPlayer } from "@/components/admin/video-player";
import { cn } from "@/lib/cn";
import { safePageLink } from "@/components/payload/blocks/validation";
import config from "@/payload.config";
import type { Announcement, Campaign, Course, Event, Faq, Home, Logo, Media, Page, Testimonial, Video } from "@/payload-types";
import { mediaSrc } from "@/lib/cms/media-url";

type PageBlock = NonNullable<Page["sections"] | Home["sections"]>[number];
type PageBlockType = PageBlock["blockType"];
type BlockOf<T extends PageBlockType> = Extract<PageBlock, { blockType: T }>;
type RenderBlock<T extends PageBlockType> = (block: BlockOf<T>) => ReactNode | Promise<ReactNode>;
type RichTextData = unknown;
type RecordValue = Record<string, unknown>;

function isRecord(value: unknown): value is RecordValue {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function populated<T>(value: number | T | null | undefined): T | null {
  return typeof value === "object" && value !== null ? value : null;
}

function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function childrenOf(value: unknown): unknown[] {
  return isRecord(value) && Array.isArray(value.children) ? value.children : [];
}

function renderRichTextNode(value: unknown, key: string): ReactNode {
  if (!isRecord(value)) return null;
  const type = text(value.type);
  const children = childrenOf(value).map((child, index) => renderRichTextNode(child, `${key}-${index}`));
  if (type === "text") {
    const format = typeof value.format === "number" ? value.format : 0;
    let node: ReactNode = text(value.text);
    if ((format & 1) !== 0) node = <strong>{node}</strong>;
    if ((format & 2) !== 0) node = <em>{node}</em>;
    return <span key={key}>{node}</span>;
  }
  if (type === "heading") {
    const tag = text(value.tag);
    if (tag === "h3") return <h3 key={key} className="mt-6 text-xl font-bold text-ink">{children}</h3>;
    if (tag === "h4") return <h4 key={key} className="mt-5 text-lg font-semibold text-ink">{children}</h4>;
    return <h2 key={key} className="mt-8 text-2xl font-bold text-ink">{children}</h2>;
  }
  if (type === "paragraph") return <p key={key} className="mb-4 leading-relaxed text-muted">{children}</p>;
  if (type === "quote") return <blockquote key={key} className="my-6 border-l-4 border-brand-accent pl-4 text-lg text-ink">{children}</blockquote>;
  if (type === "list") {
    return value.listType === "number"
      ? <ol key={key} className="mb-4 list-decimal space-y-2 pl-6">{children}</ol>
      : <ul key={key} className="mb-4 list-disc space-y-2 pl-6">{children}</ul>;
  }
  if (type === "listitem") return <li key={key} className="text-muted">{children}</li>;
  if (type === "link" || type === "autolink") {
    const fields = isRecord(value.fields) ? value.fields : {};
    const href = text(value.url) || text(fields.url);
    if (safePageLink(href) !== true) return <span key={key}>{children}</span>;
    return href.startsWith("https://") || href.startsWith("mailto:")
      ? <a key={key} href={href} target={href.startsWith("https://") ? "_blank" : undefined} rel={href.startsWith("https://") ? "noopener noreferrer" : undefined} className="text-green underline underline-offset-4">{children}</a>
      : <Link key={key} href={href} className="text-green underline underline-offset-4">{children}</Link>;
  }
  return children.length ? <span key={key}>{children}</span> : null;
}

function RichText({ value }: { value: RichTextData }) {
  const root = isRecord(value) ? value.root : undefined;
  return <div className="prose max-w-none">{childrenOf(root).map((node, index) => renderRichTextNode(node, `rich-${index}`))}</div>;
}

function SafeLink({ href, label, className }: { href: string; label: string; className?: string }) {
  if (safePageLink(href) !== true) return null;
  return href.startsWith("https://") || href.startsWith("mailto:")
    ? <a href={href} target={href.startsWith("https://") ? "_blank" : undefined} rel={href.startsWith("https://") ? "noopener noreferrer" : undefined} className={className}>{label}</a>
    : <Link href={href} className={className}>{label}</Link>;
}

function LinkButton({ link }: { link: { label: string; url: string } }) {
  return <SafeLink href={link.url} label={link.label} className={buttonVariants({ variant: "default", size: "lg" })} />;
}

function MediaImage({ value, sizes, className }: { value: number | Media | null | undefined; sizes: string; className: string }) {
  const image = populated(value);
  const src = mediaSrc(image?.url);
  if (!src) return null;
  return <Image src={src} alt={image?.altText ?? ""} fill sizes={sizes} className={className} />;
}

function VideoCard({ video }: { video: Video }) {
  return (
    <Card className="h-full">
      <Link href={`/explore/${video.slug}`} className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label={`Open ${video.title}`}>
        <div className="relative aspect-video overflow-hidden bg-muted">
          <MediaImage value={video.cover} sizes="(min-width: 1024px) 360px, (min-width: 768px) 50vw, 100vw" className="object-cover transition-transform group-hover:scale-105" />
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

function renderHero(block: BlockOf<"hero">) {
  const image = populated(block.image);
  return <section className="bg-soft py-16 md:py-24"><Container className="grid items-center gap-10 lg:grid-cols-2"><div className="space-y-6">
    {block.eyebrow ? <p className="text-sm font-bold uppercase tracking-wide text-green">{block.eyebrow}</p> : null}
    <h1 className="max-w-3xl text-4xl font-black leading-tight text-ink md:text-6xl">{block.heading}</h1>
    <p className="max-w-2xl text-lg leading-relaxed text-muted md:text-xl">{block.subheading}</p>
    <div className="flex flex-wrap gap-3">{block.primaryLink?.url ? <LinkButton link={block.primaryLink} /> : null}{block.secondaryLink?.url ? <SafeLink href={block.secondaryLink.url} label={block.secondaryLink.label} className={buttonVariants({ variant: "outline", size: "lg" })} /> : null}</div>
  </div>{image?.url ? <div className="relative aspect-video overflow-hidden rounded-2xl bg-card"><MediaImage value={block.image} sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" /></div> : null}</Container></section>;
}

function renderRichTextBlock(block: BlockOf<"richText">) {
  return <section className="py-12 md:py-16"><Container className="max-w-3xl"><RichText value={block.content} /></Container></section>;
}

function renderTextMedia(block: BlockOf<"textMedia">) {
  const image = populated(block.image);
  const imageNode = image?.url ? <div className="relative aspect-video overflow-hidden rounded-2xl bg-soft"><MediaImage value={block.image} sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" /></div> : null;
  const copy = <div className="space-y-5"><h2 className="text-3xl font-bold text-ink">{block.heading}</h2><RichText value={block.content} /></div>;
  return <section className="py-12 md:py-16"><Container className="grid items-center gap-8 lg:grid-cols-2">{block.imageSide === "left" ? <>{imageNode}{copy}</> : <>{copy}{imageNode}</>}</Container></section>;
}

function renderFeaturedVideo(block: BlockOf<"featuredVideo">) {
  const video = populated(block.video);
  if (!video || video._status !== "published") return null;
  const cover = populated(video.cover);
  return <section className="py-12 md:py-16"><Container className="space-y-5"><h2 className="text-3xl font-bold text-ink">{video.title}</h2><VideoPlayer youtubeVideoId={video.providerVideoId} isShort={video.isShort ?? false} posterUrl={mediaSrc(cover?.url)} title={video.title} /></Container></section>;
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
    const rows = await payload.find({ collection: "videos", where: { and: [{ _status: { equals: "published" } }, { categories: { contains: category.id } }] }, sort: "sortOrder", limit: block.maxItems, depth: 2, overrideAccess: false });
    videos = rows.docs;
  }
  videos = videos.slice(0, block.maxItems);
  if (!videos.length) return null;
  return <section className="py-12 md:py-16"><Container className="space-y-6"><h2 className="text-3xl font-bold text-ink">{block.title}</h2><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{videos.map((video) => <VideoCard key={video.id} video={video} />)}</div></Container></section>;
}

function ProgramCards({ records }: { records: (Announcement | Event | Campaign | Course)[] }) {
  if (!records.length) return null;
  return <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{records.map((item) => {
    const flyer = populated(item.flyer);
    const external = typeof item.ctaUrl === "string" && safePageLink(item.ctaUrl) === true;
    return <Card key={item.id} className="h-full">{flyer?.url ? <div className="relative aspect-video bg-soft"><MediaImage value={item.flyer} sizes="(min-width: 1024px) 360px, (min-width: 768px) 50vw, 100vw" className="object-cover" /></div> : null}<CardHeader><CardTitle className="text-lg">{item.title}</CardTitle><CardDescription>{item.description ?? ""}</CardDescription></CardHeader>{external && item.ctaLabel ? <CardContent><a href={item.ctaUrl ?? "#"} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "link" })}>{item.ctaLabel}</a></CardContent> : null}</Card>;
  })}</div>;
}

function activeProgramWhere(): Where {
  const now = new Date().toISOString();
  return { and: [{ _status: { equals: "published" } }, { or: [{ startsAt: { less_than_equal: now } }, { startsAt: { exists: false } }] }, { or: [{ endsAt: { greater_than_equal: now } }, { endsAt: { exists: false } }] }] };
}

async function renderAnnouncements(block: BlockOf<"announcements">) {
  try {
    const payload = await getPayload({ config });
    const rows = await payload.find({ collection: "announcements", where: activeProgramWhere(), sort: "-startsAt", limit: block.maxItems, depth: 2, overrideAccess: false });
    if (!rows.docs.length) return null;
    return <section className="py-12 md:py-16"><Container className="space-y-6"><h2 className="text-3xl font-bold text-ink">Announcements</h2><ProgramCards records={rows.docs} /></Container></section>;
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
      const result = await payload.find({ collection: "courses", where: { _status: { equals: "published" } }, sort: "-updatedAt", limit: block.maxItems, depth: 2, overrideAccess: false });
      records = result.docs;
    } else {
      const result = await payload.find({ collection, where: activeProgramWhere(), sort: "startsAt", limit: block.maxItems, depth: 2, overrideAccess: false });
      records = result.docs;
    }
    const titles = { events: "Upcoming events", campaigns: "Campaigns", announcements: "Announcements", courses: "Courses" } satisfies Record<typeof collection, string>;
    const limited = records.slice(0, block.maxItems);
    if (!limited.length) return null;
    return <section className="py-12 md:py-16"><Container className="space-y-6"><h2 className="text-3xl font-bold text-ink">{block.title || titles[collection]}</h2><ProgramCards records={limited} /></Container></section>;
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
      const result = await payload.find({ collection: "faq", where: { and: [{ _status: { equals: "published" } }, { placement: { in: block.placement } }] }, sort: "sortOrder", limit: block.maxItems, depth: 2, overrideAccess: false });
      items = result.docs;
    }
    items = items.slice(0, block.maxItems);
    if (!items.length) return null;
    return <section className="py-12 md:py-16"><Container className="max-w-3xl space-y-5"><h2 className="text-3xl font-bold text-ink">Frequently asked questions</h2><div className="space-y-3">{items.map((faq) => <details key={faq.id} className="rounded-xl border border-line bg-card p-5"><summary className="cursor-pointer font-semibold text-ink">{faq.question}</summary><div className="mt-4"><RichText value={faq.answer} /></div></details>)}</div></Container></section>;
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
      const result = await payload.find({ collection: "testimonials", where: { and: [{ _status: { equals: "published" } }, { consentConfirmed: { equals: true } }] }, sort: "sortOrder", limit: block.maxItems, depth: 2, overrideAccess: false });
      items = result.docs;
    }
    items = items.slice(0, block.maxItems);
    if (!items.length) return null;
    return <section className="bg-soft py-12 md:py-16"><Container className="space-y-6">{block.title ? <h2 className="text-3xl font-bold text-ink">{block.title}</h2> : null}<div className="grid gap-5 md:grid-cols-2">{items.map((item) => <Card key={item.id}><CardContent className="space-y-4 pt-5"><blockquote className="text-lg leading-relaxed text-ink">“{item.quote}”</blockquote><p className="font-semibold text-ink">{item.name}{item.roleOrganization ? <span className="font-normal text-muted"> · {item.roleOrganization}</span> : null}</p></CardContent></Card>)}</div></Container></section>;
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
      const result = await payload.find({ collection: "logos", where: { _status: { equals: "published" } }, sort: "sortOrder", limit: 50, depth: 2, overrideAccess: false });
      items = result.docs;
    }
    if (!items.length) return null;
    return <section className="py-10"><Container className="space-y-5">{block.title ? <h2 className="text-center text-2xl font-bold text-ink">{block.title}</h2> : null}<ul className="flex flex-wrap items-center justify-center gap-8">{items.map((item) => {
      const logo = populated(item.logo);
      const logoSrc = mediaSrc(logo?.url);
      if (!logoSrc) return null;
      const image = <Image src={logoSrc} alt={logo?.altText ?? item.name} width={200} height={100} className="max-h-16 w-auto object-contain" />;
      return <li key={item.id}>{item.link ? <a href={item.link} target="_blank" rel="noopener noreferrer" aria-label={item.name}>{image}</a> : image}</li>;
    })}</ul></Container></section>;
  } catch (error) {
    console.error("Could not render logo strip block.", error);
    return null;
  }
}

function renderSchoolsPartners(block: BlockOf<"schoolsPartners">) {
  return <section className="py-12 md:py-16"><Container><Card className="bg-soft"><CardContent className="grid gap-8 p-6 md:grid-cols-2 md:p-10"><div className="space-y-4"><h2 className="text-3xl font-bold text-ink">{block.heading}</h2><p className="text-muted">{block.description}</p>{block.link?.url ? <LinkButton link={block.link} /> : null}</div><ul className="space-y-4">{block.benefits.map((benefit, index) => <li key={benefit.id ?? `${benefit.title}-${index}`}><h3 className="font-semibold text-ink">{benefit.title}</h3><p className="text-muted">{benefit.text}</p></li>)}</ul></CardContent></Card></Container></section>;
}

function renderNewsletter(block: BlockOf<"newsletterCta">) {
  return <section className="py-12 md:py-16"><Container><Card><CardContent className="space-y-4 p-6 md:p-10"><h2 className="text-3xl font-bold text-ink">{block.heading}</h2><p className="max-w-2xl text-muted">{block.description}</p><NewsletterForm source="page_section" buttonLabel={block.buttonLabel} /></CardContent></Card></Container></section>;
}

function renderContact(block: BlockOf<"contactForm">) {
  return <section className="py-12 md:py-16"><Container className="max-w-3xl"><InquiryForm heading={block.heading} description={block.description} buttonLabel={block.buttonLabel} successMessage={block.successMessage} /></Container></section>;
}

function renderComingSoon(block: BlockOf<"comingSoon">) {
  return <section className="bg-ink py-12 text-paper md:py-16"><Container className="space-y-5"><Badge variant="secondary">Coming soon</Badge><h2 className="text-3xl font-bold">{block.heading}</h2><p className="max-w-2xl text-paper/80">{block.description}</p>{block.showWaitlist ? <WaitlistForm heading={block.heading} /> : null}</Container></section>;
}

function renderCtaBanner(block: BlockOf<"ctaBanner">) {
  return <section className="py-12 md:py-16"><Container><Card className="bg-ink text-paper"><CardContent className="space-y-4 p-6 md:p-10"><h2 className="text-3xl font-bold">{block.heading}</h2><p className="max-w-2xl text-paper/80">{block.text}</p>{block.link?.url ? <LinkButton link={block.link} /> : null}</CardContent></Card></Container></section>;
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

export async function PageSectionRenderer({ sections, fallbackTitle }: { sections: Page["sections"] | Home["sections"]; fallbackTitle?: string }) {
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

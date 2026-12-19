import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageSectionRenderer } from "@/components/blocks/page-section-renderer";
import { PricingCardsBlockView } from "@/components/blocks/redesign-sections";
import { Container } from "@/components/ui/Container";
import { constructMetadata } from "@/lib/seo";
import { env } from "@/lib/env";
import { getPublishedPageBySlug } from "@/lib/repositories/payload-page.repository";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPageBySlug("pricing");
  if (!page) {
    return constructMetadata({
      title: "Pricing | TerraLearn",
      description:
        "Watch our free SDG videos, then explore hands-on STEM courses when you're ready. Course badges are included.",
    });
  }
  const title = page.seo?.metaTitle ?? page.title;
  const description = page.seo?.metaDescription ?? undefined;
  const shareImage = page.seo?.shareImage;
  const image =
    typeof shareImage === "object" && shareImage !== null
      ? (shareImage.url ?? undefined)
      : undefined;
  return {
    ...constructMetadata({ title, description, image }),
    alternates: {
      canonical: new URL("/pricing", env.NEXT_PUBLIC_SERVER_URL).toString(),
    },
  };
}

export default async function PricingPage() {
  const page = await getPublishedPageBySlug("pricing");
  if (page && page.sections && page.sections.length > 0) {
    return (
      <PageSectionRenderer
        sections={page.sections}
        fallbackTitle={page.title}
      />
    );
  }

  return (
    <>
      <section className="bg-paper py-12 sm:py-16">
        <Container className="grid grid-cols-1 md:grid-cols-[1.1fr_0.9fr] gap-8 items-center">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-teal mb-3">
              TERRALEARN PRICING
            </p>
            <h1 className="font-serif text-5xl sm:text-6xl font-bold tracking-tight text-ink leading-[1.04]">
              Start with
              <br />
              the SDGs.
              <br />
              <em className="italic font-medium text-teal">
                Go further by
                <br />
                doing.
              </em>
            </h1>
            <p className="text-muted text-base sm:text-lg leading-relaxed max-w-md mt-5">
              Watch our free SDG videos, then explore hands-on STEM courses when you&apos;re ready.
              Course badges are included.
            </p>
            <div className="mt-6">
              <Link
                href="/explore"
                className="text-sm font-bold text-ink hover:text-teal transition-colors inline-flex items-center gap-1.5"
              >
                Watch the free videos <span aria-hidden="true" className="text-teal">↗</span>
              </Link>
            </div>
          </div>

          <div className="relative h-72 sm:h-80 max-w-sm w-full mx-auto rounded-3xl bg-sky overflow-hidden flex items-end justify-center">
            <div className="relative w-44 h-64">
              <Image
                src="/mascots/taiwo.png"
                alt="TerraLearn learner Taiwo"
                fill
                sizes="176px"
                className="object-contain object-bottom"
              />
            </div>
            <div className="absolute right-4 bottom-4 rounded-2xl bg-paper px-3.5 py-2 text-xs font-bold text-ink shadow-sm">
              Curiosity
              <br />
              starts here.
            </div>
          </div>
        </Container>
      </section>

      <PricingCardsBlockView
        footnote="Paid course pricing will be announced soon. Each paid course includes its completion badge."
        cards={[
          {
            eyebrow: "FREE VIDEO ACCESS",
            title: "Free SDG videos",
            description:
              "Begin with animated stories about the Sustainable Development Goals and the planet we share.",
            priceLabel: "Free",
            priceSubtext: "SDG video access",
            features: [
              { text: "Animated videos about environmental challenges" },
              { text: "Stories introducing the Sustainable Development Goals" },
              { text: "A friendly starting point for ages 5–15" },
            ],
            ctaLabel: "Watch the free videos",
            ctaUrl: "/explore",
            tone: "paper",
          },
          {
            eyebrow: "COURSES + BADGES",
            title: "Courses + badges",
            description:
              "Go beyond watching with practical STEM courses designed around making, testing, and discovery.",
            priceLabel: "Coming soon",
            priceSubtext: "Pricing will be announced soon",
            features: [
              { text: "Hands-on STEM courses and guided challenges" },
              { text: "Interactive learning activities" },
              { text: "A completion badge included with each paid course" },
            ],
            ctaLabel: "Browse action courses",
            ctaUrl: "/courses",
            tone: "sky",
          },
        ]}
      />
    </>
  );
}


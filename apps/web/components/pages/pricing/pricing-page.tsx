import Link from "next/link";
import { cn } from "@/lib/cn";
import { Check, Globe, GraduationCap, Heart, House, Smile, Star, Users, type LucideIcon } from "lucide-react";
import { HomeIllustration } from "@/components/pages/home/home-illustration";
import { tactileButton } from "@/components/pages/site-wide/button-styles";
import { StyledLine, StyledParagraphs } from "@/components/pages/site-wide/styled-text";
import { styledText } from "@/components/pages/site-wide/text-style";
import { NotifyForm } from "@/components/pages/pricing/notify-form";
import { NOTIFY_ID, type AudienceIcon, type PricingContent } from "@/components/pages/pricing/pricing-content";

/**
 * PRICING PAGE (/pricing), Dec 2026. Same look as Home, About, Schools and
 * FAQs: white, Cabinet Grotesk headings, tactile buttons. Top to bottom:
 * the "free, for now" title, the box of what's included (two characters
 * beside it on laptops), then the 25% reward with the email box — after
 * the offer, so visitors see what they get before being asked for
 * anything. The words come from /admin → Pricing page.
 */
export function PricingPage({ content }: { content: PricingContent }) {
  return (
    <div className="bg-white font-rounded text-tl-ink">
      <PricingHero hero={content.hero} />
      <PlanBox plan={content.plan} />
      {content.notify.show ? <NotifySection notify={content.notify} /> : null}
      {content.faqLine.show && content.faqLine.link ? (
        <p className="px-6 pt-6 pb-24 text-center text-lg text-tl-ink-2">
          {content.faqLine.text}{" "}
          <Link href={content.faqLine.link.url} className="font-extrabold text-tl-blue-text underline underline-offset-4 hover:text-tl-blue-dark">
            {content.faqLine.link.label}
          </Link>
        </p>
      ) : (
        <div className="pb-24" />
      )}
    </div>
  );
}

const AUDIENCE_ICON: Record<AudienceIcon, LucideIcon> = {
  home: House,
  school: GraduationCap,
  people: Users,
  child: Smile,
  heart: Heart,
  globe: Globe,
};

/** PRICING › 1. Label, title with its small ", for now", one line, and who it's for. */
function PricingHero({ hero }: { hero: PricingContent["hero"] }) {
  return (
    <section aria-labelledby="pricing-title" className="px-6 pt-16 pb-4 text-center lg:pt-24">
      {hero.eyebrow ? (
        <p className="inline-flex min-h-9 items-center gap-2 rounded-full bg-tl-success-tint px-4 text-tl-eyebrow text-tl-success-text">
          <span aria-hidden="true" className="size-2 rounded-full bg-tl-sea" />
          {hero.eyebrow}
        </p>
      ) : null}
      <h1 id="pricing-title" className={`mx-auto mt-7 max-w-5xl ${styledText("text-tl-hero", "text-tl-ink", hero.titleStyle)}`}>
        <StyledLine text={hero.title} />
        {hero.titleNote ? <span className="tl-title-note text-tl-ink-3">{hero.titleNote}</span> : null}
      </h1>
      {hero.intro.length > 0 ? (
        <div className="mx-auto mt-7 max-w-2xl text-xl leading-relaxed font-semibold text-tl-ink-2 md:text-2xl md:leading-relaxed">
          <StyledParagraphs text={hero.intro} />
        </div>
      ) : null}
      {hero.audiences.length > 0 ? (
        <ul aria-label="Who it's for" className="mt-8 flex flex-wrap justify-center gap-2.5">
          {hero.audiences.map((audience) => {
            const Icon = AUDIENCE_ICON[audience.icon];
            return (
              <li key={audience.label} className="inline-flex min-h-10 items-center gap-2 rounded-full bg-tl-blue-tint px-4 font-extrabold text-tl-blue-dark">
                <Icon aria-hidden="true" className="size-4" strokeWidth={2.5} />
                {audience.label}
              </li>
            );
          })}
        </ul>
      ) : null}
    </section>
  );
}

/** PRICING › 2. The box of what's included, with a character on each side on laptops. */
function PlanBox({ plan }: { plan: PricingContent["plan"] }) {
  return (
    <section aria-labelledby="plan-title" className="px-6 pt-12">
      <div className="relative mx-auto max-w-xl">
        {plan.leftPicture ? (
          <div className="absolute -left-32 bottom-8 hidden w-38 xl:block">
            <HomeIllustration image={plan.leftPicture} sizes="152px" />
          </div>
        ) : null}
        {plan.rightPicture ? (
          <div className="absolute top-20 -right-28 hidden w-36 xl:block">
            <HomeIllustration image={plan.rightPicture} sizes="144px" />
          </div>
        ) : null}
        <div className="relative overflow-hidden rounded-3xl border-2 border-tl-line bg-white shadow-tl-card">
          <div className="bg-tl-blue px-8 pt-8 pb-7 text-center text-white">
            <h2 id="plan-title" className="text-tl-eyebrow opacity-85">
              {plan.label}
            </h2>
            <p className="mt-2.5 font-display text-6xl leading-none font-extrabold tracking-tight md:text-7xl">
              {plan.price}
              {plan.priceNote ? <span className="ml-1.5 font-rounded text-base font-bold tracking-normal opacity-85">{plan.priceNote}</span> : null}
            </p>
            {plan.subline ? <p className="mt-2.5 font-semibold opacity-90">{plan.subline}</p> : null}
          </div>
          <ul className="px-6 pt-6 pb-2 md:px-8">
            {plan.features.map((feature) => (
              <li key={feature.title} className="flex items-start gap-4 border-b border-tl-line py-4 last:border-b-0">
                <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-lg bg-tl-sea text-white shadow-tl-press-sea">
                  <Check className="size-4.5" strokeWidth={3.5} />
                </span>
                <div>
                  <p className="text-lg font-extrabold text-tl-ink">{feature.title}</p>
                  {feature.text ? <p className="mt-0.5 leading-relaxed text-tl-ink-2">{feature.text}</p> : null}
                </div>
              </li>
            ))}
          </ul>
          {plan.button || plan.footnote ? (
            <div className="px-6 pt-4 pb-8 text-center md:px-8">
              {plan.button ? (
                <Link href={plan.button.url} className={cn(tactileButton({ tone: "primary" }), "w-full")}>
                  {plan.button.label}
                </Link>
              ) : null}
              {plan.footnote ? <p className="mt-4 text-sm text-tl-ink-3">{plan.footnote}</p> : null}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/** PRICING › 3. The reward sticker, heading, one line and the email box. */
function NotifySection({ notify }: { notify: PricingContent["notify"] }) {
  return (
    <section id={NOTIFY_ID} aria-labelledby="notify-title" className="scroll-mt-24 px-6 pt-20 pb-8">
      <div className="relative mx-auto max-w-4xl rounded-3xl bg-tl-blue-tint px-6 pt-19 pb-12 text-center md:px-16 md:pt-16 md:pb-14">
        {notify.stickerBig ? (
          <div
            aria-hidden="true"
            className="absolute -top-10 right-4 grid size-24 rotate-6 place-content-center rounded-full bg-tl-orange text-tl-ink shadow-tl-press-orange md:-top-13 md:right-12 md:size-33"
          >
            <span className="font-display text-3xl leading-none font-extrabold tracking-tight md:text-5xl">{notify.stickerBig}</span>
            {notify.stickerSmall ? <span className="text-tl-eyebrow">{notify.stickerSmall}</span> : null}
          </div>
        ) : null}
        {notify.badge ? (
          <p className="inline-flex min-h-9 items-center gap-2 rounded-full bg-white px-4 text-tl-eyebrow text-tl-blue-dark">
            <Star aria-hidden="true" className="size-4 fill-tl-orange text-tl-orange" />
            {notify.badge}
          </p>
        ) : null}
        <h2 id="notify-title" className={`mt-5 ${styledText("text-tl-section", "text-tl-blue-dark", notify.headingStyle)}`}>
          <StyledLine text={notify.heading} />
        </h2>
        {notify.text.length > 0 ? (
          <div className="mx-auto mt-5 max-w-xl space-y-4 text-lg leading-relaxed text-tl-ink-2">
            <StyledParagraphs text={notify.text} />
          </div>
        ) : null}
        <NotifyForm placeholder={notify.placeholder} buttonLabel={notify.buttonLabel} successMessage={notify.successMessage} />
      </div>
    </section>
  );
}

import { EnquiryForm } from "@/components/pages/enquiry-form/enquiry-form";
import type { EnquiryResult, EnquiryValues } from "@/components/pages/enquiry-form/enquiry-form-content";
import { EnquiryPoint, OtherLine } from "@/components/pages/enquiry-form/enquiry-page-parts";
import { HomeIllustration } from "@/components/pages/home/home-illustration";
import { PARTNER_FORM_ID, type PartnerContent } from "@/components/pages/partner-with-us/partner-with-us-content";
import { tactileButton } from "@/components/pages/site-wide/button-styles";
import { StyledLine, StyledParagraphs } from "@/components/pages/site-wide/styled-text";
import { styledText } from "@/components/pages/site-wide/text-style";

/**
 * PARTNER WITH US (/partner-with-us). White: the title beside the picture,
 * four ways to work together, then the form in the centre.
 */
export function PartnerWithUsPage({
  content,
  submit,
}: {
  content: PartnerContent;
  submit: (values: EnquiryValues) => Promise<EnquiryResult>;
}) {
  const { hero, ways } = content;
  return (
    <div className="bg-white font-rounded text-tl-ink">
      <section aria-labelledby="partner-title" className="px-6 pt-14 pb-16 lg:pt-20 lg:pb-24">
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="text-center lg:text-left">
            <h1 id="partner-title" className={styledText("text-tl-hero", "text-tl-ink", hero.titleStyle)}>
              <StyledLine text={hero.title} />
            </h1>
            <div className="mt-7 text-xl leading-relaxed font-semibold text-tl-ink-2">
              <StyledParagraphs text={hero.intro} />
            </div>
            <a href={`#${PARTNER_FORM_ID}`} className={`mt-9 ${tactileButton({ tone: "primary" })}`}>
              {hero.buttonLabel}
            </a>
          </div>
          {hero.picture ? (
            <HomeIllustration image={hero.picture} priority sizes="(min-width: 1024px) 520px, 90vw" className="mx-auto max-h-136 w-auto" />
          ) : null}
        </div>
      </section>

      {ways.points.length > 0 ? (
        <section aria-labelledby="partner-ways-title" className="px-6 py-16 lg:py-20">
          <div className="mx-auto max-w-6xl">
            <h2 id="partner-ways-title" className={styledText("text-tl-feature", "text-tl-blue-text", ways.headingStyle)}>
              <StyledLine text={ways.heading} />
            </h2>
            <ul className="mt-12 grid gap-x-16 gap-y-12 md:grid-cols-2">
              {ways.points.map((point) => (
                <EnquiryPoint key={point.title} point={point} />
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section id={PARTNER_FORM_ID} aria-labelledby="partner-form-title" className="scroll-mt-20 px-6 py-16 lg:py-20">
        <div className="mx-auto max-w-2xl">
          <h2 id="partner-form-title" className={`text-center text-balance ${styledText("text-tl-section", "text-tl-ink", content.formHeadingStyle)}`}>
            <StyledLine text={content.formHeading} />
          </h2>
          <div className="mt-4 mb-12 text-center text-tl-body text-tl-ink-2">
            <StyledParagraphs text={content.formIntro} />
          </div>
          <EnquiryForm form={content.form} submit={submit} />
        </div>
      </section>
      <OtherLine {...content.otherLine} />
    </div>
  );
}

import Image from "next/image";
import type { BookADemoContent } from "@/components/pages/book-a-demo/book-a-demo-content";
import { EnquiryForm } from "@/components/pages/enquiry-form/enquiry-form";
import type { EnquiryResult, EnquiryValues } from "@/components/pages/enquiry-form/enquiry-form-content";
import { EnquiryPoint, OtherLine } from "@/components/pages/enquiry-form/enquiry-page-parts";
import type { HomeImage } from "@/components/pages/home/home-content";
import { StyledLine, StyledParagraphs } from "@/components/pages/site-wide/styled-text";
import { styledText } from "@/components/pages/site-wide/text-style";
import { cn } from "@/lib/cn";

/**
 * BOOK A DEMO (/book-a-demo). White, title and form in the centre, two
 * characters standing at the edges on laptops, then what the demo covers.
 */
export function BookADemoPage({
  content,
  submit,
}: {
  content: BookADemoContent;
  submit: (values: EnquiryValues) => Promise<EnquiryResult>;
}) {
  const { hero, show } = content;
  return (
    <div className="bg-white font-rounded text-tl-ink">
      <section aria-labelledby="demo-title" className="px-6 pt-16 text-center lg:pt-24">
        <h1 id="demo-title" className={`mx-auto max-w-5xl ${styledText("text-tl-hero", "text-tl-ink", hero.titleStyle)}`}>
          <StyledLine text={hero.title} />
        </h1>
        <div className="mx-auto mt-7 max-w-2xl text-xl leading-relaxed font-semibold text-tl-ink-2 md:text-2xl md:leading-relaxed">
          <StyledParagraphs text={hero.intro} />
        </div>
      </section>

      <section aria-label="Book a demo" className="relative mx-auto max-w-7xl px-6 pt-14 pb-20 lg:pb-28">
        <Character picture={content.leftPicture} className="left-6" />
        <Character picture={content.rightPicture} className="right-6" />
        <div className="relative mx-auto max-w-2xl">
          <EnquiryForm form={content.form} submit={submit} />
        </div>
      </section>

      {show.points.length > 0 ? (
        <section aria-labelledby="demo-show-title" className="px-6 pt-4 pb-16 lg:pb-20">
          <div className="mx-auto max-w-6xl">
            <h2 id="demo-show-title" className={styledText("text-tl-feature", "text-tl-blue-text", show.headingStyle)}>
              <StyledLine text={show.heading} />
            </h2>
            <ul className="mt-12 grid gap-x-14 gap-y-12 md:grid-cols-3">
              {show.points.map((point) => (
                <EnquiryPoint key={point.title} point={point} />
              ))}
            </ul>
          </div>
        </section>
      ) : null}
      <OtherLine {...content.otherLine} />
    </div>
  );
}

/** Decoration beside the form; hidden where there isn't room for it. */
function Character({ picture, className }: { picture: HomeImage | null; className: string }) {
  if (!picture?.src) return null;
  return (
    <Image
      src={picture.src}
      alt=""
      width={picture.width}
      height={picture.height}
      sizes="224px"
      className={cn("absolute bottom-28 hidden h-auto max-h-104 w-auto max-w-56 object-contain xl:block", className)}
    />
  );
}

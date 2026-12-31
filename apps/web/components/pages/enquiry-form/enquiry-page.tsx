import { EnquiryForm } from "@/components/pages/enquiry-form/enquiry-form";
import type {
  EnquiryFormContent,
  EnquiryResult,
  EnquiryValues,
  WhatsAppContent,
} from "@/components/pages/enquiry-form/enquiry-form-content";
import { cn } from "@/lib/cn";
import { StyledLine, StyledParagraphs } from "@/components/pages/site-wide/styled-text";
import type { StyledText } from "@/components/pages/site-wide/styled-text-data";
import { styledText, type TextStyle } from "@/components/pages/site-wide/text-style";

export type EnquiryPageContent = {
  title: StyledText;
  titleStyle: TextStyle;
  intro: StyledText;
  form: EnquiryFormContent;
  whatsApp?: WhatsAppContent;
  seo: { metaTitle: string; metaDescription: string };
};

/**
 * BOOK A DEMO and PARTNER WITH US: a title, one line and the form, kept
 * short so all of it shows at once on a laptop.
 */
export function EnquiryPage({
  content,
  submit,
}: {
  content: EnquiryPageContent;
  submit: (values: EnquiryValues) => Promise<EnquiryResult>;
}) {
  const titleId = `${content.form.kind}-title`;
  return (
    <section aria-labelledby={titleId} className="bg-white px-6 pt-6 pb-12 font-rounded text-tl-ink">
      <div className={cn("mx-auto", content.form.kind === "partner" ? "max-w-4xl" : "max-w-2xl")}>
        <h1 id={titleId} className={`text-center ${content.titleStyle.size === "design" ? "tl-size-m" : ""} ${styledText("text-tl-hero", "text-tl-ink", content.titleStyle)}`}>
          <StyledLine text={content.title} />
        </h1>
        <div className="mt-2.5 mb-5 text-center font-semibold text-balance text-tl-ink-2">
          <StyledParagraphs text={content.intro} />
        </div>
        <EnquiryForm form={content.form} whatsApp={content.whatsApp} submit={submit} />
      </div>
    </section>
  );
}

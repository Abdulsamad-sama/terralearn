import { Container } from "@/components/ui/Container";
import { constructMetadata } from "@/lib/seo";
import { InquiryForm } from "@/components/inquiry-form";

export const metadata = constructMetadata({
  title: "Contact",
  description: "Get in touch with TerraLearn.",
});

export default function ContactPage() {
  return (
    <Container className="py-16 md:py-24 max-w-4xl">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        <div>
          <h1 className="text-4xl md:text-5xl font-black mb-6 text-ink">Let&apos;s collaborate.</h1>
          <p className="text-xl text-muted leading-relaxed mb-8">
            Are you a school administrator, potential partner, or NGO? We&apos;d love to hear from you. Fill out the form, and a member of our team will get back to you shortly.
          </p>
          <div className="space-y-4">
            <div>
              <h4 className="font-bold text-ink">General Inquiries</h4>
              <a href="mailto:hello@terralearn.org" className="text-green hover:underline">hello@terralearn.org</a>
            </div>
          </div>
        </div>
        <div>
          <InquiryForm />
        </div>
      </div>
    </Container>
  );
}

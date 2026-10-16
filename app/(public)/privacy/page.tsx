import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { constructMetadata } from "@/lib/seo";
import { PageSectionRenderer } from "@/components/blocks/page-section-renderer";
import { env } from "@/lib/env";
import { getPublishedPageBySlug } from "@/lib/repositories/payload-page.repository";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPageBySlug("privacy");
  if (!page) return constructMetadata({ title: "Privacy Policy", description: "Privacy Policy for TerraLearn." });
  const title = page.seo?.metaTitle || page.title;
  const description = page.seo?.metaDescription || undefined;
  const shareImage = page.seo?.shareImage;
  const image = typeof shareImage === "object" && shareImage !== null ? shareImage.url ?? undefined : undefined;
  return { ...constructMetadata({ title, description, image }), alternates: { canonical: new URL("/privacy", env.NEXT_PUBLIC_SERVER_URL).toString() } };
}

export default async function PrivacyPolicyPage() {
  const cmsPage = await getPublishedPageBySlug("privacy");
  if (cmsPage) return <PageSectionRenderer sections={cmsPage.sections} fallbackTitle={cmsPage.title} />;
  return (
    <div className="py-20 md:py-32">
      <Container className="max-w-3xl">
        <h1 className="text-4xl md:text-5xl font-bold text-ink mb-6">Privacy Policy</h1>
        <p className="text-muted mb-12">Last updated: {new Date().toLocaleDateString()}</p>

        <div className="space-y-8 text-ink/80 leading-relaxed">
          <section>
            <h2 className="text-2xl font-bold text-ink mb-4">1. Introduction</h2>
            <p>
              Welcome to TerraLearn. We respect your privacy and are committed to protecting your personal data. 
              This privacy policy will inform you as to how we look after your personal data when you visit our website 
              and tell you about your privacy rights.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-ink mb-4">2. The Data We Collect About You</h2>
            <p className="mb-2">We may collect, use, store and transfer different kinds of personal data about you which we have grouped together as follows:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong>Identity Data</strong> includes first name, last name, username or similar identifier.</li>
              <li><strong>Contact Data</strong> includes email address and telephone numbers.</li>
              <li><strong>Technical Data</strong> includes internet protocol (IP) address, browser type and device information (public visitors do not create user accounts).</li>
              <li><strong>Usage Data</strong> includes information about how you use our website, products and services.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-ink mb-4">3. How We Use Your Personal Data</h2>
            <p>
              We will only use your personal data when the law allows us to. Most commonly, we will use your personal data 
              in the following circumstances:
            </p>
            <ul className="list-disc pl-6 space-y-2 mt-2">
              <li>Where we need to perform the contract we are about to enter into or have entered into with you.</li>
              <li>Where it is necessary for our legitimate interests (or those of a third party) and your interests and fundamental rights do not override those interests.</li>
              <li>Where we need to comply with a legal obligation.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-ink mb-4">4. Data Security</h2>
            <p>
              We have put in place appropriate security measures to prevent your personal data from being accidentally lost, 
              used or accessed in an unauthorised way, altered or disclosed.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-ink mb-4">5. Contact Us</h2>
            <p>
              If you have any questions about this privacy policy or our privacy practices, please contact us at:
              <br />
              <a href="mailto:hello@apply.terralearn.org" className="text-green hover:underline">hello@apply.terralearn.org</a>
            </p>
          </section>
        </div>
      </Container>
    </div>
  );
}

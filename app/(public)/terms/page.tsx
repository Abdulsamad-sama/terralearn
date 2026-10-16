import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { constructMetadata } from "@/lib/seo";
import { PageSectionRenderer } from "@/components/blocks/page-section-renderer";
import { env } from "@/lib/env";
import { getPublishedPageBySlug } from "@/lib/repositories/payload-page.repository";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPageBySlug("terms");
  if (!page) return constructMetadata({ title: "Terms of Service", description: "Terms of Service for TerraLearn." });
  const title = page.seo?.metaTitle || page.title;
  const description = page.seo?.metaDescription || undefined;
  const shareImage = page.seo?.shareImage;
  const image = typeof shareImage === "object" && shareImage !== null ? shareImage.url ?? undefined : undefined;
  return { ...constructMetadata({ title, description, image }), alternates: { canonical: new URL("/terms", env.NEXT_PUBLIC_SERVER_URL).toString() } };
}

export default async function TermsOfServicePage() {
  const cmsPage = await getPublishedPageBySlug("terms");
  if (cmsPage) return <PageSectionRenderer sections={cmsPage.sections} fallbackTitle={cmsPage.title} />;
  return (
    <div className="py-20 md:py-32">
      <Container className="max-w-3xl">
        <h1 className="text-4xl md:text-5xl font-bold text-ink mb-6">Terms of Service</h1>
        <p className="text-muted mb-12">Last updated: {new Date().toLocaleDateString()}</p>

        <div className="space-y-8 text-ink/80 leading-relaxed">
          <section>
            <h2 className="text-2xl font-bold text-ink mb-4">1. Agreement to Terms</h2>
            <p>
              By accessing our website at terralearn.org, you are agreeing to be bound by these terms of service, 
              all applicable laws and regulations, and agree that you are responsible for compliance with any applicable local laws.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-ink mb-4">2. Use License</h2>
            <p className="mb-2">
              Permission is granted to temporarily download one copy of the materials (information or software) on TerraLearn&apos;s website 
              for personal, non-commercial transitory viewing only. This is the grant of a license, not a transfer of title, and under this license you may not:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Modify or copy the materials;</li>
              <li>Use the materials for any commercial purpose, or for any public display (commercial or non-commercial);</li>
              <li>Attempt to decompile or reverse engineer any software contained on TerraLearn&apos;s website;</li>
              <li>Remove any copyright or other proprietary notations from the materials; or</li>
              <li>Transfer the materials to another person or &quot;mirror&quot; the materials on any other server.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-ink mb-4">3. Disclaimer</h2>
            <p>
              The materials on TerraLearn&apos;s website are provided on an &apos;as is&apos; basis. TerraLearn makes no warranties, 
              expressed or implied, and hereby disclaims and negates all other warranties including, without limitation, 
              implied warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement of 
              intellectual property or other violation of rights.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-ink mb-4">4. Limitations</h2>
            <p>
              In no event shall TerraLearn or its suppliers be liable for any damages (including, without limitation, damages for 
              loss of data or profit, or due to business interruption) arising out of the use or inability to use the materials on 
              TerraLearn&apos;s website, even if TerraLearn or a TerraLearn authorized representative has been notified orally or in writing 
              of the possibility of such damage.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-ink mb-4">5. Revisions and Errata</h2>
            <p>
              The materials appearing on TerraLearn&apos;s website could include technical, typographical, or photographic errors. 
              TerraLearn does not warrant that any of the materials on its website are accurate, complete or current. 
              TerraLearn may make changes to the materials contained on its website at any time without notice.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-ink mb-4">6. Governing Law</h2>
            <p>
              These terms and conditions are governed by and construed in accordance with the laws of your jurisdiction 
              and you irrevocably submit to the exclusive jurisdiction of the courts in that State or location.
            </p>
          </section>
        </div>
      </Container>
    </div>
  );
}

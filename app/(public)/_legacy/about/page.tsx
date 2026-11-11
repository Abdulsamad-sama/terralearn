// LEGACY-REMOVED(phase7): archived outside the routable tree; public About is served from the CMS slug reader.
import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import Image from "next/image";
import { constructMetadata } from "@/lib/seo";
import { getPublishedTeamMembers } from "@/lib/repositories/team.repository";
import { SectionHeader } from "@/components/section-header";
import { PageSectionRenderer } from "@/components/blocks/page-section-renderer";
import { env } from "@/lib/env";
import { getPublishedPageBySlug } from "@/lib/repositories/payload-page.repository";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPageBySlug("about");
  if (!page) return constructMetadata({ title: "About", description: "Learn about the team behind TerraLearn." });
  const title = page.seo?.metaTitle || page.title;
  const description = page.seo?.metaDescription || undefined;
  const shareImage = page.seo?.shareImage;
  const image = typeof shareImage === "object" && shareImage !== null ? shareImage.url ?? undefined : undefined;
  return {
    ...constructMetadata({ title, description, image }),
    alternates: { canonical: new URL("/about", env.NEXT_PUBLIC_SERVER_URL).toString() },
  };
}

export const revalidate = 3600;

export default async function AboutPage() {
  const cmsPage = await getPublishedPageBySlug("about");
  if (cmsPage) return <PageSectionRenderer sections={cmsPage.sections} fallbackTitle={cmsPage.title} />;
  const team = await getPublishedTeamMembers();

  return (
    <main>
      <section className="bg-ink text-white py-16 md:py-24">
        <Container className="max-w-4xl">
          <h1 className="text-4xl md:text-6xl font-black mb-8 leading-tight">
            Education that<br />reflects the world.
          </h1>
          <p className="text-xl md:text-2xl text-[#d5e5de] leading-relaxed mb-8 max-w-2xl">
            We believe that environmental and developmental education becomes more meaningful when young people can see themselves, their communities and their future in the story.
          </p>
          <div className="h-1 w-20 bg-green rounded-full" />
        </Container>
      </section>

      <section className="py-16 md:py-24">
        <Container>
          <SectionHeader
            title="Why TerraLearn?"
            description="Our approach to education is built on three core pillars designed specifically for young minds."
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-card border border-line rounded-[24px] p-8">
              <span className="w-12 h-12 bg-green/10 text-green rounded-full flex items-center justify-center font-black text-xl mb-6">1</span>
              <h3 className="text-2xl font-bold mb-4">Storytelling</h3>
              <p className="text-muted leading-relaxed">
                Complex ideas become memorable when they are connected to stories. We use narrative and visual media to break down big concepts.
              </p>
            </div>
            <div className="bg-card border border-line rounded-[24px] p-8">
              <span className="w-12 h-12 bg-green/10 text-green rounded-full flex items-center justify-center font-black text-xl mb-6">2</span>
              <h3 className="text-2xl font-bold mb-4">African context</h3>
              <p className="text-muted leading-relaxed">
                Learning should reflect the places and realities young people know. Our content is rooted in African environments and experiences.
              </p>
            </div>
            <div className="bg-card border border-line rounded-[24px] p-8">
              <span className="w-12 h-12 bg-green/10 text-green rounded-full flex items-center justify-center font-black text-xl mb-6">3</span>
              <h3 className="text-2xl font-bold mb-4">Action</h3>
              <p className="text-muted leading-relaxed">
                Knowledge should help young people understand and participate in change. We focus on agency and positive impact.
              </p>
            </div>
          </div>
        </Container>
      </section>

      <section className="py-16 md:py-24 bg-paper">
        <Container>
          <SectionHeader
            title="Our Team"
            description="The educators, creators, and builders behind TerraLearn."
          />
          {team.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {team.map((member) => (
                <div key={member.id} className="group">
                  <div className="aspect-square bg-card rounded-[24px] mb-4 overflow-hidden border border-line relative">
                    {member.photoUrl || member.user?.image ? (
                      <Image
                        src={member.photoUrl || member.user?.image || ""}
                        alt={member.name}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-line/50 text-muted font-bold text-4xl">
                        {member.name.charAt(0)}
                      </div>
                    )}
                  </div>
                  <h3 className="text-xl font-bold mb-1">{member.name}</h3>
                  <p className="text-green font-bold text-sm mb-3 uppercase tracking-wider">{member.roleTitle}</p>
                  {member.bio && (
                    <p className="text-sm text-muted line-clamp-3">{member.bio}</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-card border border-line rounded-[30px]">
              <h2 className="text-2xl font-bold mb-2">Team profiles coming soon</h2>
              <p className="text-muted">We&apos;re updating our team directory.</p>
            </div>
          )}
        </Container>
      </section>
    </main>
  );
}

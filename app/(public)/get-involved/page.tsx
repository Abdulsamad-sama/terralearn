import { Container } from "@/components/ui/Container";
import { constructMetadata } from "@/lib/seo";
import { SectionHeader } from "@/components/section-header";
import Link from "next/link";

export const metadata = constructMetadata({
  title: "Get Involved",
  description: "Join TerraLearn in making education engaging and accessible.",
});

export default function GetInvolvedPage() {
  return (
    <main>
      <section className="bg-ink text-white py-16 md:py-24">
        <Container className="max-w-4xl">
          <h1 className="text-4xl md:text-6xl font-black mb-8 leading-tight">
            Be part of the story.
          </h1>
          <p className="text-xl md:text-2xl text-[#d5e5de] leading-relaxed mb-8 max-w-2xl">
            TerraLearn is growing. Whether you are a student, an educator, a parent, or an organization, there is a place for you in our community.
          </p>
          <div className="h-1 w-20 bg-green rounded-full" />
        </Container>
      </section>

      <section className="py-16 md:py-24">
        <Container>
          <SectionHeader
            title="How you can participate"
            description="Find the path that fits you best."
          />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-card border border-line rounded-[24px] p-8 flex flex-col h-full">
              <div className="flex-1">
                <h3 className="text-2xl font-bold mb-4">For Young People</h3>
                <p className="text-muted leading-relaxed mb-6">
                  Ready to learn? Explore our growing library of stories and join the waitlist for our upcoming courses.
                </p>
              </div>
              <div className="flex gap-4">
                <Link href="/explore" className="inline-flex px-6 py-3 rounded-full font-bold bg-green text-white hover:bg-green/90 transition-colors">
                  Explore Stories
                </Link>
                <Link href="/courses" className="inline-flex px-6 py-3 rounded-full font-bold border border-line bg-white text-ink hover:bg-paper transition-colors">
                  Join Waitlist
                </Link>
              </div>
            </div>

            <div className="bg-card border border-line rounded-[24px] p-8 flex flex-col h-full">
              <div className="flex-1">
                <h3 className="text-2xl font-bold mb-4">For Educators & Schools</h3>
                <p className="text-muted leading-relaxed mb-6">
                  Looking for engaging, culturally relevant materials for your students? Partner with us to bring TerraLearn into your classrooms.
                </p>
              </div>
              <div>
                <Link href="/partners" className="inline-flex px-6 py-3 rounded-full font-bold bg-ink text-white hover:bg-ink/90 transition-colors">
                  Partner with us
                </Link>
              </div>
            </div>

            <div className="bg-card border border-line rounded-[24px] p-8 flex flex-col h-full">
              <div className="flex-1">
                <h3 className="text-2xl font-bold mb-4">For Parents & Supporters</h3>
                <p className="text-muted leading-relaxed mb-6">
                  Want to support our mission or follow our progress? Join our community newsletter to stay updated on what we&apos;re building.
                </p>
              </div>
              <form className="flex flex-col sm:flex-row gap-3">
                <input type="email" aria-label="Email address" placeholder="Your email address" required className="flex-1 p-[12px_16px] border border-[#cbd9d0] rounded-full text-ink outline-none" />
                <button type="submit" className="inline-flex px-6 py-3 rounded-full font-bold bg-green text-white justify-center items-center shrink-0 hover:bg-green/90 transition-colors">
                  Subscribe
                </button>
              </form>
            </div>

            <div className="bg-card border border-line rounded-[24px] p-8 flex flex-col h-full">
              <div className="flex-1">
                <h3 className="text-2xl font-bold mb-4">For Organizations & Donors</h3>
                <p className="text-muted leading-relaxed mb-6">
                  Help us scale our impact. We are looking for partners and funders who share our vision for education in Africa.
                </p>
              </div>
              <div>
                <a href="mailto:hello@terralearn.org" className="inline-flex px-6 py-3 rounded-full font-bold bg-ink text-white hover:bg-ink/90 transition-colors">
                  Contact Us
                </a>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}

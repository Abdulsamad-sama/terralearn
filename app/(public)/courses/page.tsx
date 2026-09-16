import { Container } from "@/components/ui/Container";
import { constructMetadata } from "@/lib/seo";

export const metadata = constructMetadata({
  title: "Courses",
  description: "Join the waitlist for TerraLearn environmental education courses.",
});

export default function CoursesPage() {
  return (
    <main>
      <section className="bg-paper py-16 md:py-24 border-b border-line">
        <Container className="max-w-4xl text-center">
          <div className="font-black text-green uppercase tracking-[0.12em] text-xs mb-4">Learning is coming</div>
          <h1 className="text-4xl md:text-6xl font-black mb-6 text-ink leading-tight">
            Structured learning<br />for curious minds.
          </h1>
          <p className="text-xl md:text-2xl text-muted leading-relaxed mb-10 max-w-2xl mx-auto">
            TerraLearn is building structured courses that combine our visual stories with active learning, assessments, and certificates.
          </p>
        </Container>
      </section>

      <section className="py-16 md:py-24">
        <Container className="max-w-3xl">
          <div className="bg-ink text-white rounded-[32px] p-8 md:p-16 text-center">
            <h2 className="text-3xl md:text-4xl font-black mb-6">Join the waitlist.</h2>
            <p className="text-xl text-[#d5e5de] mb-10">
              We are finalizing our first courses. Drop your email below and we&apos;ll notify you the moment enrollment opens.
            </p>
            <form className="max-w-md mx-auto flex flex-col gap-3">
              <input 
                type="email" 
                aria-label="Email address" 
                placeholder="Your email address" 
                required 
                className="w-full p-4 border border-[#cbd9d0] rounded-full text-ink bg-white outline-none text-center" 
              />
              <button 
                type="submit" 
                className="w-full px-6 py-4 rounded-full font-extrabold bg-green text-white hover:bg-green/90 transition-colors"
              >
                Notify me when courses open
              </button>
            </form>
          </div>
        </Container>
      </section>
    </main>
  );
}

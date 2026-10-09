import { Container } from "@/components/ui/Container";
import { constructMetadata } from "@/lib/seo";

import { WaitlistForm } from "@/components/waitlist-form";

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
            TerraLearn is preparing structured educational storytelling programs designed for young people, schools, and partner organizations.
          </p>
        </Container>
      </section>

      <section className="py-16 md:py-24">
        <Container className="max-w-3xl flex flex-col items-center">
          <WaitlistForm />
        </Container>
      </section>
    </main>
  );
}

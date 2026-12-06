import { Suspense } from "react";
import { Container } from "@/components/ui/Container";
import { constructMetadata } from "@/lib/seo";
import { getPublishedProgramsByType } from "@/lib/repositories/payload-program.repository";
import { CoursesTabs } from "@/components/courses-tabs";

export const metadata = constructMetadata({
  title: "Courses & Events",
  description: "Explore upcoming events, campaigns, and structured environmental education courses from TerraLearn.",
});

export const revalidate = 3600;

export default async function CoursesPage() {
  const currentTime = new Date().getTime();
  const [events, campaigns, courses] = await Promise.all([
    getPublishedProgramsByType("events"),
    getPublishedProgramsByType("campaigns"),
    getPublishedProgramsByType("courses"),
  ]);

  return (
    <main>
      <section className="border-b border-line bg-paper py-16 md:py-24">
        <Container className="max-w-4xl text-center">
          <div className="mb-4 text-xs font-black uppercase tracking-wide text-green">Learning &amp; Events</div>
          <h1 className="mb-6 text-4xl font-black leading-tight text-ink md:text-6xl">Courses, events &amp; campaigns.</h1>
          <p className="mx-auto mb-10 max-w-2xl text-xl leading-relaxed text-muted md:text-2xl">TerraLearn brings environmental education to life through structured programs, live events, and community campaigns.</p>
        </Container>
      </section>
      <Suspense fallback={<div className="py-12 text-center text-muted" role="status">Loading programs…</div>}>
        <CoursesTabs events={events} campaigns={campaigns} courses={courses} now={currentTime} />
      </Suspense>
    </main>
  );
}

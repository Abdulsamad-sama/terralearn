import Link from "next/link";
import { EpisodeGrid } from "@/components/pages/library/episode-grid";
import { ClassTags } from "@/components/pages/library/subject-visuals";
import type { LibraryContent, LibraryEpisode, LibrarySubject } from "@/components/pages/library/library-content";

/**
 * SUBJECT PAGE (/categories/<subject>), Dec 2026: a link back to the
 * Learning Library, the subject's name, line and class tags, then its
 * episodes with a search box. The subject's words come from its Category;
 * the rest from /admin → Learning Library page.
 */
export function SubjectPage({
  subject,
  episodes,
  content,
}: {
  subject: LibrarySubject;
  episodes: LibraryEpisode[];
  content: LibraryContent;
}) {
  const words = content.subjectPage;
  return (
    <div className="bg-white font-rounded text-tl-ink">
      <nav aria-label="Breadcrumb" className="mx-auto max-w-7xl px-6 pt-8 font-bold text-tl-ink-3 lg:px-10">
        <Link href="/explore" className="text-tl-blue-text underline underline-offset-4 hover:text-tl-blue-dark">
          {words.backLabel}
        </Link>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">{subject.name}</span>
      </nav>
      <section aria-labelledby="subject-title" className="px-6 pt-10 text-center">
        <h1 id="subject-title" className="mx-auto max-w-5xl text-tl-hero text-tl-ink">{subject.name}</h1>
        {subject.description ? (
          <p className="mx-auto mt-6 max-w-2xl text-xl leading-relaxed font-semibold text-tl-ink-2 md:text-2xl md:leading-relaxed">
            {subject.description}
          </p>
        ) : null}
        <ClassTags classes={subject.classes} large className="mt-6 justify-center" />
      </section>
      <EpisodeGrid episodes={episodes} words={words} />
    </div>
  );
}

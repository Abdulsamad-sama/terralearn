import { NextResponse } from "next/server";
import { getLibraryFeed, type LibraryFeedSubject } from "@/lib/repositories/library.repository";
import { getLearnerHomeContent } from "@/lib/repositories/learner-home.repository";
import type { LibraryPicture } from "@/components/pages/library/library-content";

/**
 * What the learning app (learn.terralearn.org) shows on a child's home: the
 * words from /admin → Learning app home, and every Learning Library subject
 * with its published episodes. Public, read-only content; pictures get
 * full addresses because the app lives on another domain.
 */

function absolute(picture: LibraryPicture | null, base: string): LibraryPicture | null {
  return picture ? { ...picture, url: new URL(picture.url, base).toString() } : null;
}

function withFullPictures(subject: LibraryFeedSubject, base: string): LibraryFeedSubject {
  return {
    ...subject,
    picture: absolute(subject.picture, base),
    episodes: subject.episodes.map((episode) => ({ ...episode, picture: absolute(episode.picture, base) })),
  };
}

export async function GET(request: Request) {
  const [content, subjects] = await Promise.all([getLearnerHomeContent(), getLibraryFeed()]);
  return NextResponse.json(
    { content, subjects: subjects.map((subject) => withFullPictures(subject, request.url)) },
    { headers: { "Cache-Control": "public, s-maxage=120, stale-while-revalidate=600" } },
  );
}

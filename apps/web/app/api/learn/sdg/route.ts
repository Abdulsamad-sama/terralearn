import { NextResponse } from "next/server";
import { getSdgSeriesList } from "@/lib/repositories/sdg.repository";
import type { SdgSeries, SdgVideo } from "@/components/pages/sdg/sdg-content";
import type { LibraryPicture } from "@/components/pages/library/library-content";

/**
 * The SDG Series for the learning app (learn.terralearn.org): each series
 * that uses the goals layout, with its goals, videos, activities and
 * quizzes. Public, read-only content. Pictures and uploaded videos get full
 * addresses because the app lives on another domain.
 */

const full = (url: string, base: string) => new URL(url, base).toString();
const fullPicture = (picture: LibraryPicture | null, base: string) => (picture ? { ...picture, url: full(picture.url, base) } : null);
const fullVideo = (video: SdgVideo, base: string): SdgVideo => ({
  ...video,
  src: video.kind === "file" ? full(video.src, base) : video.src,
  picture: fullPicture(video.picture, base),
});

function withFullAddresses(series: SdgSeries, base: string): SdgSeries {
  return {
    ...series,
    fullSeries: series.fullSeries.map((video) => fullVideo(video, base)),
    fullSeriesPicture: fullPicture(series.fullSeriesPicture, base),
    goals: series.goals.map((goal) => ({
      ...goal,
      videos: goal.videos.map((video) => fullVideo(video, base)),
      more: { ...goal.more, video: goal.more.video ? fullVideo(goal.more.video, base) : null },
    })),
  };
}

export async function GET(request: Request) {
  const list = await getSdgSeriesList();
  return NextResponse.json(
    { series: list.map((series) => withFullAddresses(series, request.url)) },
    { headers: { "Cache-Control": "public, s-maxage=120, stale-while-revalidate=600" } },
  );
}

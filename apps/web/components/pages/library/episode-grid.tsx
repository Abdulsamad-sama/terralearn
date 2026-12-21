"use client";

import { useId, useState } from "react";
import Image from "next/image";
import { Play, Search } from "lucide-react";
import { VideoDialog, type VideoDialogItem } from "@/components/video/video-dialog";
import type { LibraryContent, LibraryEpisode } from "@/components/pages/library/library-content";

/** The episodes that contain the search words. */
export function matchEpisodes(episodes: readonly LibraryEpisode[], query: string): LibraryEpisode[] {
  const words = query.trim().toLowerCase();
  if (!words) return [...episodes];
  return episodes.filter((episode) => `${episode.number} ${episode.title} ${episode.description}`.toLowerCase().includes(words));
}

function toDialogItem(episode: LibraryEpisode): VideoDialogItem {
  return {
    id: episode.id,
    title: episode.number ? `${episode.number}: ${episode.title}` : episode.title,
    slug: episode.slug,
    providerVideoId: episode.providerVideoId,
    sourceUrl: episode.sourceUrl,
    isShort: episode.isShort,
    description: episode.description,
  };
}

/**
 * SUBJECT PAGE › the search box and the episodes. Each episode plays in a
 * pop-up, as on the old Explore page.
 */
export function EpisodeGrid({ episodes, words }: { episodes: LibraryEpisode[]; words: LibraryContent["subjectPage"] }) {
  const [query, setQuery] = useState("");
  const [playing, setPlaying] = useState<LibraryEpisode | null>(null);
  const searchId = useId();
  const shown = matchEpisodes(episodes, query);
  const count = `${shown.length} ${shown.length === 1 ? "episode" : "episodes"}`;

  return (
    <>
      <div role="search" className="relative mx-auto mt-9 max-w-xl px-6">
        <label htmlFor={searchId} className="sr-only">Search the episodes</label>
        <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-11 size-5 -translate-y-1/2 text-tl-ink-3" strokeWidth={2.5} />
        <input
          id={searchId}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={words.searchPlaceholder}
          className="min-h-14 w-full rounded-full border border-tl-ink/10 bg-white pr-5 pl-13 text-lg font-semibold text-tl-ink shadow-tl-rest placeholder:text-tl-ink-3 focus:border-tl-blue focus:ring-4 focus:ring-tl-blue/20 focus:outline-none"
        />
      </div>

      <section aria-labelledby="episodes-title" className="mx-auto max-w-7xl px-6 pt-14 pb-24 lg:px-10">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 id="episodes-title" className="font-display text-3xl font-extrabold tracking-tight">{words.episodesHeading}</h2>
          <p aria-live="polite" className="font-bold text-tl-ink-3">{count}</p>
        </div>
        {shown.length > 0 ? (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((episode) => (
              <li key={episode.id} className="flex">
                <button
                  type="button"
                  onClick={() => setPlaying(episode)}
                  aria-label={`Watch ${episode.number ? `${episode.number}: ` : ""}${episode.title}`}
                  className="group flex w-full flex-col rounded-3xl border border-tl-ink/8 bg-white p-3 pb-5 text-left shadow-tl-float transition-transform hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-tl-blue/40"
                >
                  <span className="relative block aspect-4/3 overflow-hidden rounded-2xl bg-tl-blue-tint">
                    {episode.picture ? (
                      <Image
                        src={episode.picture.url}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 380px, (min-width: 640px) 45vw, 90vw"
                        className="object-cover object-top"
                      />
                    ) : null}
                    <span aria-hidden="true" className="absolute right-3 bottom-3 grid size-11 place-items-center rounded-full bg-white text-tl-blue shadow-tl-card transition-transform group-hover:scale-110">
                      <Play className="ml-0.5 size-4.5 fill-current" />
                    </span>
                  </span>
                  {episode.number ? (
                    <span className="mx-2 mt-4 text-xs font-extrabold tracking-widest text-tl-blue-text uppercase">{episode.number}</span>
                  ) : null}
                  <span className="mx-2 mt-1.5 font-display text-xl leading-snug font-extrabold tracking-tight text-tl-ink">{episode.title}</span>
                  {episode.description ? (
                    <span className="mx-2 mt-2 line-clamp-3 leading-relaxed text-tl-ink-2">{episode.description}</span>
                  ) : null}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-3xl border border-dashed border-tl-line px-4 py-12 text-center font-semibold text-tl-ink-2">
            {episodes.length > 0 ? words.noMatch : words.emptyText}
          </p>
        )}
      </section>

      <VideoDialog
        video={playing ? toDialogItem(playing) : null}
        open={playing !== null}
        onOpenChange={(open) => {
          if (!open) setPlaying(null);
        }}
      />
    </>
  );
}

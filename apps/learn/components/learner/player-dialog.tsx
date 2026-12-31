"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { saveEpisodeProgress } from "@/lib/actions/learner-home";
import type { PlayableEpisode } from "@/lib/learner/view";
import { FavouriteButton } from "./favourite-button";
import { Icon } from "./learner-icons";

/* The parts of the YouTube IFrame Player API used here. */
interface YouTubePlayer {
  getCurrentTime(): number;
  getDuration(): number;
  destroy(): void;
}
interface YouTubeNamespace {
  Player: new (
    element: HTMLElement,
    options: { videoId: string; host?: string; playerVars?: Record<string, number | string>; events?: { onStateChange?: (event: { data: number }) => void } },
  ) => YouTubePlayer;
}
declare global {
  interface Window {
    YT?: YouTubeNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

const ENDED = 0;
const PAUSED = 2;

/** Loads YouTube's player script once. */
function loadYouTube(): Promise<YouTubeNamespace> {
  return new Promise((resolve) => {
    if (window.YT?.Player) return resolve(window.YT);
    const before = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      before?.();
      if (window.YT) resolve(window.YT);
    };
    if (!document.querySelector("script[data-yt]")) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      script.dataset.yt = "1";
      document.head.appendChild(script);
    }
  });
}

/**
 * Plays an episode and saves how far the child got: every 10% while it
 * plays, when they pause, at the end and when they close it.
 */
export function PlayerDialog({ episode, onClose }: { episode: PlayableEpisode; onClose: () => void }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const holder = useRef<HTMLDivElement>(null);
  const saved = useRef(episode.percent);
  const changed = useRef(false);
  const [watched, setWatched] = useState(episode.watched);

  useEffect(() => {
    const el = dialog.current;
    el?.showModal();
    return () => el?.close();
  }, []);

  useEffect(() => {
    const id = episode.providerVideoId;
    const target = holder.current;
    if (!id || !target) return;
    let player: YouTubePlayer | null = null;
    let timer: number | undefined;
    let cancelled = false;

    const save = async (percent: number) => {
      const rounded = Math.min(100, Math.round(percent));
      if (rounded <= saved.current) return;
      saved.current = rounded;
      changed.current = true;
      const result = await saveEpisodeProgress({ episodeId: episode.id, subjectSlug: episode.subjectSlug, percent: rounded });
      if (result.ok && result.data.watched) setWatched(true);
    };
    const percentNow = () => {
      const duration = player?.getDuration() ?? 0;
      return duration > 0 ? ((player?.getCurrentTime() ?? 0) / duration) * 100 : 0;
    };

    loadYouTube().then((YT) => {
      if (cancelled) return;
      const mount = document.createElement("div");
      target.replaceChildren(mount);
      player = new YT.Player(mount, {
        videoId: id,
        host: "https://www.youtube-nocookie.com",
        playerVars: { rel: 0, modestbranding: 1, playsinline: 1, autoplay: 1 },
        events: {
          onStateChange: ({ data }) => {
            if (data === ENDED) void save(100);
            else if (data === PAUSED) void save(percentNow());
          },
        },
      });
      timer = window.setInterval(() => {
        const p = percentNow();
        if (p - saved.current >= 10 || (p >= 90 && saved.current < 90)) void save(p);
      }, 4000);
    });

    return () => {
      cancelled = true;
      window.clearInterval(timer);
      const last = percentNow();
      if (last > saved.current) void save(last);
      player?.destroy();
    };
  }, [episode]);

  const close = () => {
    onClose();
    if (changed.current) router.refresh();
  };

  return (
    <dialog ref={dialog} className="ldlg lplayer" aria-labelledby="play-h" onClose={close} onCancel={close}>
      <div className="lplayer-frame">
        {episode.providerVideoId ? (
          <div ref={holder} className="lyt" />
        ) : (
          <div className="lyt lyt-off">
            <p>This story plays on another site.</p>
            {episode.sourceUrl ? <a className="btn pri" href={episode.sourceUrl} target="_blank" rel="noopener noreferrer">Watch it there</a> : null}
          </div>
        )}
      </div>
      <div className="lplayer-bar">
        <div>
          <p className="lk">{episode.subjectName}</p>
          <h2 id="play-h">{episode.title}</h2>
          {watched ? <p className="ldone"><Icon name="check" />Watched</p> : null}
        </div>
        <div className="lplayer-act">
          <FavouriteButton episode={episode} />
          <button type="button" className="btn sec" onClick={close}>Close</button>
        </div>
      </div>
    </dialog>
  );
}

"use client";

import { useEffect, useRef } from "react";
import type { SdgVideo } from "@/lib/learner/sdg";
import { Icon } from "./learner-icons";

function Frame({ video }: { video: SdgVideo }) {
  if (video.kind === "file") {
    return (
      <video key={video.key} src={video.src} controls autoPlay playsInline poster={video.picture?.url} className="lyt">
        <track kind="captions" />
      </video>
    );
  }
  const src =
    video.kind === "youtube"
      ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.src)}?autoplay=1&rel=0&modestbranding=1&playsinline=1`
      : `${video.src}${video.src.includes("?") ? "&" : "?"}autoplay=1`;
  return <iframe key={video.key} className="lyt" src={src} title={video.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />;
}

/** Plays SDG videos. With more than one (the full series) it has previous, next and the list. */
export function SdgPlayer({ videos, index, onIndex, onClose }: { videos: SdgVideo[]; index: number; onIndex: (index: number) => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  // Opened once; no close on unmount, since that would fire onClose (and in
  // development React mounts effects twice). Removing the element ends the modal.
  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
  }, []);
  const video = videos[index];
  if (!video) return null;
  const many = videos.length > 1;
  return (
    <dialog ref={dialog} className="ldlg lplayer" aria-labelledby="sdg-play-h" onClose={onClose} onCancel={onClose}>
      <div className="lplayer-frame"><Frame video={video} /></div>
      <div className="lplayer-bar">
        <div>
          {many ? <p className="lk">{index + 1} of {videos.length}</p> : null}
          <h2 id="sdg-play-h">{video.title}</h2>
        </div>
        <div className="lplayer-act">
          {many ? (
            <>
              <button type="button" className="btn sec" disabled={index === 0} onClick={() => onIndex(index - 1)}>Previous</button>
              <button type="button" className="btn pri" disabled={index === videos.length - 1} onClick={() => onIndex(index + 1)}>Next</button>
            </>
          ) : null}
          <button type="button" className="btn sec" onClick={() => dialog.current?.close()}><Icon name="close" />Close</button>
        </div>
      </div>
      {many ? (
        <ol className="lplist">
          {videos.map((item, position) => (
            <li key={item.key}>
              <button type="button" aria-current={position === index ? "true" : undefined} onClick={() => onIndex(position)}>
                <span>{position + 1}</span>{item.title}
              </button>
            </li>
          ))}
        </ol>
      ) : null}
    </dialog>
  );
}

"use client";

import type { PlayableEpisode } from "@/lib/learner/view";
import { FavouriteButton } from "./favourite-button";
import { Icon } from "./learner-icons";
import { useLearner } from "./learner-context";

/** A story's picture and title; clicking it plays the story. */
export function EpisodeCard({ episode }: { episode: PlayableEpisode }) {
  const { openEpisode } = useLearner();
  return (
    <div className="lep">
      <button type="button" className="lep-play" onClick={() => openEpisode(episode)} aria-label={`Play ${episode.title}`}>
        <span className="lthumb">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {episode.picture ? <img src={episode.picture.url} alt="" loading="lazy" /> : null}
          <span className="lpl"><span><Icon name="play" /></span></span>
          {episode.percent > 0 && !episode.watched ? <span className="lbar"><i style={{ width: `${episode.percent}%` }} /></span> : null}
        </span>
        <span className="lep-t">{episode.title}</span>
        <span className="lep-m">
          {episode.watched ? <span className="ldone"><Icon name="check" />Watched</span> : episode.percent > 0 ? `${episode.percent}% watched` : episode.subjectName}
        </span>
      </button>
      <FavouriteButton episode={episode} compact />
    </div>
  );
}

/** The big "carry on" button on Home. */
export function ContinueButton({ episode, label }: { episode: PlayableEpisode; label: string }) {
  const { openEpisode } = useLearner();
  return (
    <button type="button" className="btn pri" onClick={() => openEpisode(episode)}>
      {label} <Icon name="arrow" />
    </button>
  );
}

export function ContinueThumb({ episode }: { episode: PlayableEpisode }) {
  const { openEpisode } = useLearner();
  return (
    <button type="button" className="lthumb lthumb-big" onClick={() => openEpisode(episode)} aria-label={`Play ${episode.title}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {episode.picture ? <img src={episode.picture.url} alt="" /> : null}
      <span className="lpl"><span><Icon name="play" /></span></span>
    </button>
  );
}

/** "Change picture" under the child's picture on Home. */
export function ChangePictureButton() {
  const { openPicture } = useLearner();
  return (
    <button type="button" className="ledit" onClick={openPicture}>
      <Icon name="camera" /><span>Change picture</span>
    </button>
  );
}

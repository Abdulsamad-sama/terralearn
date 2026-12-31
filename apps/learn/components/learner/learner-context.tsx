"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { PlayableEpisode } from "@/lib/learner/view";
import type { LearnerPicture } from "./picture";
import { PictureDialog } from "./picture-dialog";
import { PlayerDialog } from "./player-dialog";

interface LearnerActions {
  openEpisode: (episode: PlayableEpisode) => void;
  openPicture: () => void;
}

const Ctx = createContext<LearnerActions | null>(null);

/** Opens the video player and the picture changer from anywhere on the learner pages. */
export function useLearner(): LearnerActions {
  const value = useContext(Ctx);
  if (!value) throw new Error("useLearner must be used inside LearnerProvider.");
  return value;
}

export function LearnerProvider({ picture, children }: { picture: LearnerPicture; children: ReactNode }) {
  const [episode, setEpisode] = useState<PlayableEpisode | null>(null);
  const [pictureOpen, setPictureOpen] = useState(false);
  const openEpisode = useCallback((e: PlayableEpisode) => setEpisode(e), []);
  const openPicture = useCallback(() => setPictureOpen(true), []);
  const value = useMemo(() => ({ openEpisode, openPicture }), [openEpisode, openPicture]);
  return (
    <Ctx.Provider value={value}>
      {children}
      {episode ? <PlayerDialog episode={episode} onClose={() => setEpisode(null)} /> : null}
      {pictureOpen ? <PictureDialog current={picture} onClose={() => setPictureOpen(false)} /> : null}
    </Ctx.Provider>
  );
}

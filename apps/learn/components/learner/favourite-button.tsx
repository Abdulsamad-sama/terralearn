"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toggleFavourite } from "@/lib/actions/learner-home";
import type { PlayableEpisode } from "@/lib/learner/view";
import { Icon } from "./learner-icons";

/** The heart that saves a story to My favourites. */
export function FavouriteButton({ episode, compact = false }: { episode: Pick<PlayableEpisode, "id" | "title" | "favourite">; compact?: boolean }) {
  const router = useRouter();
  const [on, setOn] = useState(episode.favourite);
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      className={compact ? "lheart" : "btn sec lheart-btn"}
      aria-pressed={on}
      aria-label={`${on ? "Remove" : "Save"} ${episode.title} ${on ? "from" : "to"} My favourites`}
      disabled={pending}
      onClick={(event) => {
        event.stopPropagation();
        setOn(!on);
        start(async () => {
          const result = await toggleFavourite(episode.id);
          if (!result.ok) setOn(on);
          else router.refresh();
        });
      }}
    >
      <Icon name="heart" />
      {compact ? null : on ? "Saved" : "Save"}
    </button>
  );
}

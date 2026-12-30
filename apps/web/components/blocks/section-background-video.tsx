"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import type { BackgroundVideoPlayback } from "@/lib/design/section-background";

export interface SectionBackgroundVideoProps {
  playback: BackgroundVideoPlayback | null;
  posterUrl: string | null;
  positionClass?: string;
}

function subscribeReducedMotion(onChange: () => void) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener?.("change", onChange);
  return () => mq.removeEventListener?.("change", onChange);
}

function getReducedMotionSnapshot() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function SectionBackgroundVideo({
  playback,
  posterUrl,
  positionClass = "object-center",
}: SectionBackgroundVideoProps) {
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const prefersReducedMotion = React.useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false,
  );

  React.useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (prefersReducedMotion) {
      el.pause();
    } else {
      el.play().catch(() => {
        // Autoplay may be blocked by browser policy; poster remains visible.
      });
    }
  }, [prefersReducedMotion]);

  if (!playback || prefersReducedMotion) {
    return posterUrl ? (
      <img
        src={posterUrl}
        alt=""
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 h-full w-full select-none object-cover",
          positionClass,
        )}
      />
    ) : null;
  }

  if (playback.kind === "youtube") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      >
        {posterUrl ? (
          <img
            src={posterUrl}
            alt=""
            aria-hidden="true"
            className={cn("absolute inset-0 h-full w-full object-cover", positionClass)}
          />
        ) : null}
        <iframe
          src={playback.src}
          title="Background video"
          tabIndex={-1}
          aria-hidden="true"
          allow="autoplay; encrypted-media"
          className="pointer-events-none absolute top-1/2 left-1/2 h-[177.78vw] min-h-full w-[177.78vh] min-w-full -translate-x-1/2 -translate-y-1/2 border-0"
        />
      </div>
    );
  }

  return (
    <video
      ref={videoRef}
      src={playback.src}
      poster={posterUrl ?? undefined}
      autoPlay
      muted
      loop
      playsInline
      controls={false}
      tabIndex={-1}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 h-full w-full select-none object-cover",
        positionClass,
      )}
    />
  );
}


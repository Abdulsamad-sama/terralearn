import type { ResolvedSectionBackground } from "@/lib/design/section-background";
import { SectionBackgroundVideo } from "@/components/blocks/section-background-video";

export function SectionBackgroundLayer({
  resolved,
}: {
  resolved: ResolvedSectionBackground;
}) {
  if (!resolved.hasMediaLayer) return null;

  return (
    <>
      {resolved.imageStyle ? (
        <div
          aria-hidden="true"
          data-testid="section-background-image"
          className="pointer-events-none absolute inset-0"
          style={resolved.imageStyle}
        />
      ) : null}

      {resolved.videoPlayback || resolved.posterUrl ? (
        <SectionBackgroundVideo
          playback={resolved.videoPlayback}
          posterUrl={resolved.posterUrl}
          positionClass={resolved.positionClass}
        />
      ) : null}

      {resolved.overlayStyle ? (
        <div
          aria-hidden="true"
          data-testid="section-background-overlay"
          className="pointer-events-none absolute inset-0"
          style={resolved.overlayStyle}
        />
      ) : null}
    </>
  );
}


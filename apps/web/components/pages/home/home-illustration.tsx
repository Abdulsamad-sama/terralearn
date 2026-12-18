import Image from "next/image";
import { cn } from "@/lib/cn";
import type { HomeImage } from "@/components/pages/home/home-content";

/**
 * Shows a homepage illustration. While the image has not been added yet
 * (src is null) it shows a clearly labelled placeholder of the same shape,
 * so nobody mistakes the gap for a finished design.
 */
export function HomeIllustration({
  image,
  className,
  priority = false,
  sizes,
}: {
  image: HomeImage;
  className?: string;
  priority?: boolean;
  sizes: string;
}) {
  if (!image.src) {
    return (
      <div
        role="img"
        aria-label={image.alt}
        style={{ aspectRatio: `${image.width} / ${image.height}` }}
        className={cn(
          "flex w-full flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-tl-cream-dark bg-tl-cream/40 p-6 text-center font-rounded",
          className,
        )}
      >
        <span className="text-tl-eyebrow text-tl-ink-3">Image placeholder</span>
        <span className="text-sm font-bold text-tl-ink-2">
          {image.figmaLayer ? `Export from Figma: “${image.figmaLayer}”` : "Upload it in /admin → Home"}
        </span>
      </div>
    );
  }

  return (
    <Image
      src={image.src}
      alt={image.alt}
      width={image.width}
      height={image.height}
      sizes={sizes}
      priority={priority}
      className={cn("h-auto w-full object-contain", className)}
    />
  );
}

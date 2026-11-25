"use client";

import { useState } from "react";
import Image from "next/image";
import type { Media } from "@/payload-types";
import { mediaSrc } from "@/lib/cms/media-url";
import { cn } from "@/lib/cn";
import { useSiteBrand } from "@/components/site/site-brand-context";

export interface VideoCoverProps {
  cover: Media | null | undefined;
  title: string;
  shape: "landscape" | "short";
  sizes?: string;
  priority?: boolean;
  className?: string;
}

export function VideoCover({
  cover,
  title,
  shape,
  sizes,
  priority = false,
  className,
}: VideoCoverProps) {
  const { siteName, logoUrl } = useSiteBrand();
  const src = mediaSrc(cover?.url);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [logoFailed, setLogoFailed] = useState(false);

  const showImage = Boolean(src) && failedSrc !== src;
  const resolvedLogoSrc = logoUrl ?? "/assets/logo.png";

  return (
    <div
      className={cn(
        "relative h-full w-full overflow-hidden bg-[#dceadf]",
        shape === "short" ? "aspect-portrait" : "aspect-video",
        className,
      )}
    >
      {showImage && src ? (
        <Image
          src={src}
          alt={cover?.altText || title}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <div
          role="img"
          aria-label={title}
          className="flex h-full w-full items-center justify-center p-6"
        >
          {!logoFailed && resolvedLogoSrc ? (
            <Image
              src={resolvedLogoSrc}
              alt=""
              aria-hidden="true"
              width={320}
              height={85}
              className="h-8 w-auto max-w-[70%] object-contain opacity-80"
              crossOrigin={logoUrl ? "anonymous" : undefined}
              onError={() => setLogoFailed(true)}
            />
          ) : (
            <span className="text-center text-base font-black text-green/70">{siteName}</span>
          )}
        </div>
      )}
    </div>
  );
}


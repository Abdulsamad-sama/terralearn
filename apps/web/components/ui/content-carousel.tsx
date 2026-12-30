"use client";

import * as React from "react";
import Autoplay from "embla-carousel-autoplay";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import { cn } from "@/lib/cn";

export interface ContentCarouselProps {
  children: React.ReactNode[];
  loop?: boolean;
  autoplay?: boolean;
  autoplayInterval?: number; // In milliseconds, default 5000 (5s)
  showDots?: boolean;
  showArrows?: boolean;
  itemClassName?: string;
  className?: string;
  ariaLabel?: string;
}

export function ContentCarousel({
  children,
  loop = false,
  autoplay = false,
  autoplayInterval = 5000,
  showDots = true,
  showArrows = true,
  itemClassName = "basis-full sm:basis-1/2 lg:basis-1/3",
  className,
  ariaLabel = "Content Carousel",
}: ContentCarouselProps) {
  const [api, setApi] = React.useState<CarouselApi>();
  const [current, setCurrent] = React.useState(0);
  const [count, setCount] = React.useState(0);
  const prefersReducedMotion = React.useSyncExternalStore(
    (onChange) => {
      if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
        return () => {};
      }
      const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
      mediaQuery.addEventListener?.("change", onChange);
      return () => {
        mediaQuery.removeEventListener?.("change", onChange);
      };
    },
    () =>
      typeof window !== "undefined" && typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
        : false,
    () => false,
  );

  // Configure Autoplay plugin
  const plugins = React.useMemo(() => {
    if (!autoplay || prefersReducedMotion || children.length <= 1) return [];
    return [
      Autoplay({
        delay: autoplayInterval,
        stopOnMouseEnter: true,
        stopOnFocusIn: true,
        stopOnInteraction: false,
      }),
    ];
  }, [autoplay, autoplayInterval, prefersReducedMotion, children.length]);

  // Update slide count and current index
  React.useEffect(() => {
    if (!api) return;
    let active = true;

    const onSelect = () => {
      setCurrent(api.selectedScrollSnap());
    };
    const onReInit = () => {
      setCount(api.scrollSnapList().length);
      setCurrent(api.selectedScrollSnap());
    };

    queueMicrotask(() => {
      if (active) onReInit();
    });

    api.on("select", onSelect);
    api.on("reInit", onReInit);

    return () => {
      active = false;
      api.off("select", onSelect);
      api.off("reInit", onReInit);
    };
  }, [api]);

  if (!children.length) return null;

  return (
    <div className={cn("relative group/carousel w-full", className)}>
      <Carousel
        setApi={setApi}
        opts={{
          loop,
          align: "start",
        }}
        plugins={plugins}
        aria-label={ariaLabel}
        className="w-full"
      >
        <CarouselContent className="-ml-4">
          {children.map((child, index) => (
            <CarouselItem
              key={index}
              className={cn("pl-4", itemClassName)}
            >
              {child}
            </CarouselItem>
          ))}
        </CarouselContent>

        {showArrows && children.length > 1 && (
          <>
            <CarouselPrevious className="left-2 sm:-left-5 bg-card/90 shadow-md opacity-90 group-hover/carousel:opacity-100 transition-opacity" />
            <CarouselNext className="right-2 sm:-right-5 bg-card/90 shadow-md opacity-90 group-hover/carousel:opacity-100 transition-opacity" />
          </>
        )}
      </Carousel>

      {/* Pagination dots */}
      {showDots && count > 1 && (
        <div
          role="tablist"
          aria-label="Carousel pagination"
          className="flex justify-center items-center gap-2 mt-6"
        >
          {Array.from({ length: count }).map((_, index) => {
            const isActive = index === current;
            return (
              <button
                key={index}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Go to slide ${index + 1} of ${count}`}
                onClick={() => api?.scrollTo(index)}
                className={cn(
                  "size-2.5 rounded-full transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green",
                  isActive
                    ? "w-7 bg-green"
                    : "bg-muted-foreground/30 hover:bg-muted-foreground/60",
                )}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}


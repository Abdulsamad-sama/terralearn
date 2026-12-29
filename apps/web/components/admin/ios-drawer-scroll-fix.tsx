"use client";

import { useEffect, type ReactNode } from "react";

/**
 * Workaround for Payload 3.90.2 / @faceless-ui/modal 3.0.0 / body-scroll-lock 4.0.0-beta.0
 * (upstream issue: https://github.com/payloadcms/payload/issues/14866).
 *
 * @faceless-ui/modal passes the outer <dialog class="drawer"> element to disableBodyScroll().
 * On iOS, body-scroll-lock cancels single-finger touchmove events whenever that element
 * appears unscrollable (scrollHeight <= clientHeight). Because <dialog class="drawer"> has
 * `overflow: hidden` and the real scroll container is `.drawer__content-children`, every
 * single-finger swipe inside a CMS drawer is blocked on iOS Safari.
 *
 * Remove this provider (and its registration in payload.config.ts) once a Payload upgrade
 * locks the scrollable element or replaces body-scroll-lock.
 */

export function isIosDevice(nav: Pick<Navigator, "platform" | "maxTouchPoints"> | undefined): boolean {
  if (!nav || !nav.platform) return false;
  return /iP(ad|hone|od)/.test(nav.platform) || (nav.platform === "MacIntel" && nav.maxTouchPoints > 1);
}

function isVerticallyScrollable(el: HTMLElement): boolean {
  const { overflowY } = window.getComputedStyle(el);
  return (overflowY === "auto" || overflowY === "scroll") && el.scrollHeight > el.clientHeight + 1;
}

export function canScrollInDirection(target: EventTarget | null, boundary: HTMLElement | null, deltaY: number): boolean {
  if (deltaY === 0 || !boundary || typeof Element === "undefined" || !(target instanceof Element)) return false;
  let current: Element | null = target;
  while (current && boundary.contains(current)) {
    if (current instanceof HTMLElement && isVerticallyScrollable(current)) {
      const canScrollDown = deltaY < 0 && current.scrollTop + current.clientHeight < current.scrollHeight - 1;
      const canScrollUp = deltaY > 0 && current.scrollTop > 0;
      if (canScrollDown || canScrollUp) return true;
    }
    if (current === boundary) break;
    current = current.parentElement;
  }
  return false;
}

export function IosDrawerScrollFix({ children }: Readonly<{ children: ReactNode }>) {
  useEffect(() => {
    if (typeof window === "undefined" || !isIosDevice(window.navigator)) return;

    const cleanups = new Map<HTMLElement, () => void>();

    const attach = (contentEl: HTMLElement) => {
      if (cleanups.has(contentEl)) return;
      let lastY: number | null = null;

      const onTouchStart = (event: TouchEvent) => {
        if (event.touches.length !== 1) {
          lastY = null;
          return;
        }
        const touch = event.touches[0];
        lastY = touch ? touch.clientY : null;
      };

      const onTouchMove = (event: TouchEvent) => {
        // Leave multi-touch gestures (pinch zoom) completely untouched.
        if (event.touches.length !== 1 || lastY === null) return;
        const touch = event.touches[0];
        if (!touch) return;
        const deltaY = touch.clientY - lastY;
        lastY = touch.clientY;
        // Stop bubbling to <dialog class="drawer">'s body-scroll-lock handler only
        // while an inner container can still scroll in the swipe direction.
        if (canScrollInDirection(event.target, contentEl, deltaY)) {
          event.stopPropagation();
        }
      };

      const onTouchEnd = () => {
        lastY = null;
      };

      contentEl.addEventListener("touchstart", onTouchStart, { passive: true });
      contentEl.addEventListener("touchmove", onTouchMove, { passive: true });
      contentEl.addEventListener("touchend", onTouchEnd, { passive: true });
      contentEl.addEventListener("touchcancel", onTouchEnd, { passive: true });

      cleanups.set(contentEl, () => {
        contentEl.removeEventListener("touchstart", onTouchStart);
        contentEl.removeEventListener("touchmove", onTouchMove);
        contentEl.removeEventListener("touchend", onTouchEnd);
        contentEl.removeEventListener("touchcancel", onTouchEnd);
      });
    };

    const syncDrawers = () => {
      const current = new Set(document.querySelectorAll<HTMLElement>(".drawer .drawer__content"));
      for (const el of current) attach(el);
      for (const [el, cleanup] of cleanups) {
        if (!current.has(el)) {
          cleanup();
          cleanups.delete(el);
        }
      }
    };

    syncDrawers();
    const observer = new MutationObserver(syncDrawers);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      for (const cleanup of cleanups.values()) cleanup();
      cleanups.clear();
    };
  }, []);

  return <>{children}</>;
}

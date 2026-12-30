"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { readAnalyticsChoice, saveAnalyticsChoice, type AnalyticsChoice } from "@/lib/analytics-consent";

const BUTTON = "min-h-11 rounded-full border border-green px-5 text-sm font-bold text-green cursor-pointer";
const PRIMARY_BUTTON = "min-h-11 rounded-full bg-green px-5 text-sm font-bold text-paper cursor-pointer";

export function AnalyticsConsent() {
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) setOpen(readAnalyticsChoice() === null);
    });
    return () => {
      active = false;
    };
  }, []);

  const isPrivacyPage = pathname === "/privacy";

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !isPrivacyPage) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open, isPrivacyPage]);

  function choose(choice: AnalyticsChoice) {
    saveAnalyticsChoice(choice);
    setOpen(false);
  }

  const content = (
    <>
      <p className="mx-auto max-w-2xl text-sm">
        We’d like to use analytics cookies to see which pages are useful. They stay off unless you accept.
        If you are under 18, ask a parent or guardian first.{" "}
        <Link href="/privacy" className="underline">Privacy Policy</Link>
      </p>
      <div className="mt-3 flex justify-center gap-3">
        <button type="button" className={BUTTON} onClick={() => choose("denied")}>Decline</button>
        <button type="button" className={PRIMARY_BUTTON} onClick={() => choose("granted")}>Accept</button>
      </div>
    </>
  );

  if (!open) {
    return (
      <p className="bg-paper py-2 text-center text-xs text-ink">
        <button type="button" className="min-h-6 underline cursor-pointer" onClick={() => setOpen(true)}>
          Cookie settings
        </button>
      </p>
    );
  }

  if (isPrivacyPage) {
    return (
      <section
        aria-label="Cookie notice"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-paper p-4 pb-[max(1rem,env(safe-area-inset-bottom))] text-ink shadow-lg"
      >
        {content}
      </section>
    );
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label="Cookie notice"
      onCancel={(e) => e.preventDefault()}
      className="fixed inset-x-0 bottom-0 top-auto m-0 w-full max-w-none overscroll-contain border-t border-line bg-paper p-4 pb-[max(1rem,env(safe-area-inset-bottom))] text-ink shadow-xl backdrop:overflow-hidden backdrop:overscroll-contain backdrop:bg-ink/60"
    >
      {content}
    </dialog>
  );
}

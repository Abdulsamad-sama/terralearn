"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { readAnalyticsChoice, saveAnalyticsChoice, type AnalyticsChoice } from "@/lib/analytics-consent";

const BUTTON = "min-h-11 cursor-pointer rounded-full border border-green px-5 text-sm font-bold text-green";

export function AnalyticsConsent({ settings = false }: { settings?: boolean }) {
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState<AnalyticsChoice | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const saved = readAnalyticsChoice();
    setChoice(saved);
    if (!settings && saved === null) setOpen(true);
  }, [settings]);

  useEffect(() => {
    function syncChoice() {
      setChoice(readAnalyticsChoice());
    }
    window.addEventListener("analytics-choice-changed", syncChoice);
    window.addEventListener("storage", syncChoice);
    return () => {
      window.removeEventListener("analytics-choice-changed", syncChoice);
      window.removeEventListener("storage", syncChoice);
    };
  }, []);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);

  function choose(value: AnalyticsChoice) {
    saveAnalyticsChoice(value);
    setChoice(value);
    window.dispatchEvent(new Event("analytics-choice-changed"));
    setOpen(false);
  }

  return (
    <>
      {settings && (
        <div className="mx-auto max-w-2xl px-4 py-6 text-ink">
          <h2 className="text-xl font-bold">Cookie settings</h2>
          <p className="mt-2 text-sm">Analytics cookies are {choice === "granted" ? "enabled" : "disabled"}.</p>
          <button type="button" className={`${BUTTON} mt-3`} onClick={() => setOpen(true)}>
            Change cookie settings
          </button>
        </div>
      )}
      <dialog
        ref={dialog}
        aria-labelledby={settings ? "cookie-settings-title" : "cookie-notice-title"}
        aria-describedby={settings ? "cookie-settings-description" : "cookie-notice-description"}
        onCancel={(event) => {
          if (!settings) event.preventDefault();
          else setOpen(false);
        }}
        className="fixed inset-0 m-auto w-full max-w-lg rounded-2xl border border-line bg-paper p-6 text-ink backdrop:bg-black/65"
      >
        <h2 id={settings ? "cookie-settings-title" : "cookie-notice-title"} className="text-xl font-bold">
          {settings ? "Cookie settings" : "Your cookie choice"}
        </h2>
        <p id={settings ? "cookie-settings-description" : "cookie-notice-description"} className="mt-3 text-sm">
          We’d like to use analytics cookies to see which pages are useful. They stay off unless you accept.
          If you are under 18, ask a parent or guardian first.{" "}
          <Link href="/privacy" target="_blank" rel="noopener noreferrer" className="underline" onClick={() => {
            if (settings) setOpen(false);
          }}>Privacy Policy (opens in new tab)</Link>
        </p>
        <div className="mt-5 flex flex-wrap justify-end gap-3">
          <button type="button" className={BUTTON} onClick={() => choose("denied")}>Decline</button>
          <button type="button" className={BUTTON} onClick={() => choose("granted")}>Accept</button>
          {settings && <button type="button" className={BUTTON} onClick={() => setOpen(false)}>Close</button>}
        </div>
      </dialog>
    </>
  );
}

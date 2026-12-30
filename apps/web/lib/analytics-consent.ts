import posthog from "posthog-js";

const KEY = "tl-analytics-consent";
export type AnalyticsChoice = "granted" | "denied";

export function readAnalyticsChoice(): AnalyticsChoice | null {
  try {
    const value = window.localStorage.getItem(KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
}

export function startAnalytics() {
  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
  if (!token || posthog.__loaded) return;
  posthog.init(token, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
    defaults: "2026-05-30",
    disable_session_recording: true,
  });
}

export function saveAnalyticsChoice(choice: AnalyticsChoice) {
  try {
    window.localStorage.setItem(KEY, choice);
  } catch {
    // Storage blocked: the choice lasts for this page only.
  }
  if (choice === "granted") {
    startAnalytics();
    posthog.opt_in_capturing();
  } else if (posthog.__loaded) {
    posthog.opt_out_capturing();
    posthog.reset();
  }
}

/** Record optional events only after the visitor has opted in. */
export function captureConsentEvent(event: string, properties?: Record<string, string>) {
  if (readAnalyticsChoice() !== "granted" || !posthog.__loaded) return;
  posthog.capture(event, properties);
}

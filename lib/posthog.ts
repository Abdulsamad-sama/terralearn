// PostHog is initialised client-side in app/providers.tsx.
// This file exports the key for server-side usage if needed.
export const POSTHOG_KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY!;
export const POSTHOG_HOST =
  process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://app.posthog.com";

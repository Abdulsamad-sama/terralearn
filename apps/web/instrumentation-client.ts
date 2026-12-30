import { readAnalyticsChoice, startAnalytics } from "@/lib/analytics-consent";

// Nothing is sent to PostHog until the visitor has accepted.
if (typeof window !== "undefined" && readAnalyticsChoice() === "granted") {
  startAnalytics();
}

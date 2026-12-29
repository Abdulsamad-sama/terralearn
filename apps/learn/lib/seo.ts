import type { Metadata } from "next";

export const APP_URL = (process.env.NEXT_PUBLIC_APP_URL ?? "https://learn.terralearn.org").replace(/\/$/, "");

/** Metadata for the few pages search engines may list. Everything else stays noindex (root layout). */
export function publicPage(path: string, title: string, description: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    robots: { index: true, follow: true },
    openGraph: {
      type: "website",
      siteName: "TerraLearn",
      locale: "en_NG",
      url: path,
      title: `${title} · TerraLearn`,
      description,
      images: ["/terralearn-logo.png"],
    },
    twitter: { card: "summary", title: `${title} · TerraLearn`, description, images: ["/terralearn-logo.png"] },
  };
}

import type { Metadata } from "next";
import { AboutPage } from "@/components/pages/about/about-page";
import { aboutMission } from "@/components/pages/about/about-content";
import { constructMetadata } from "@/lib/seo";

/**
 * About Us — new design (Dec 2026). The sections live in
 * components/pages/about/. Any "about" page in /admin → Pages is left
 * untouched in the CMS as a backup; this route now shows the new design.
 */
export const metadata: Metadata = constructMetadata({
  title: "About Us",
  description: aboutMission.text,
});

export default function About() {
  return <AboutPage />;
}

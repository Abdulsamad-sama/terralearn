"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { adminPath } from "@/lib/cms/routes";

const GUIDE_ANCHORS = [
  { prefix: "/collections/videos", anchor: "youtube-video" },
  { prefix: "/collections/categories", anchor: "categories" },
  { prefix: "/collections/pages", anchor: "pages-blocks" },
  { prefix: "/globals/home", anchor: "pages-blocks" },
  { prefix: "/globals/siteSettings", anchor: "media-alt-text" },
  { prefix: "/collections/announcements", anchor: "events-announcements" },
  { prefix: "/collections/events", anchor: "events-announcements" },
  { prefix: "/collections/campaigns", anchor: "events-announcements" },
  { prefix: "/collections/courses", anchor: "events-announcements" },
  { prefix: "/collections/faq", anchor: "faq-testimonials" },
  { prefix: "/collections/testimonials", anchor: "faq-testimonials" },
  { prefix: "/collections/users", anchor: "users-invites" },
  { prefix: "/collections/roles", anchor: "roles-permissions" },
  { prefix: "/collections/audit-logs", anchor: "audit-logs" },
  { prefix: "/collections/media", anchor: "media-alt-text" },
] as const;

export function CMSGuideHelpButton() {
  const pathname = usePathname();
  const match = GUIDE_ANCHORS.find(({ prefix }) => pathname.includes(prefix));
  const href = `${adminPath("/guide")}${match ? `#${match.anchor}` : ""}`;

  return (
    <Link className="terralearn-cms-help" href={href} aria-label="Learn more from documentation" title="Learn more from documentation">
      <span aria-hidden="true">?</span>
      <span className="terralearn-cms-help__tooltip" role="tooltip">Learn more from documentation</span>
    </Link>
  );
}

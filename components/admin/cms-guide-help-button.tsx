"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const GUIDE_ANCHORS = [
  { prefix: "/collections/videos", anchor: "videos" },
  { prefix: "/collections/categories", anchor: "topics" },
  { prefix: "/collections/pages", anchor: "pages" },
  { prefix: "/globals/home", anchor: "pages" },
  { prefix: "/collections/announcements", anchor: "programs" },
  { prefix: "/collections/events", anchor: "programs" },
  { prefix: "/collections/campaigns", anchor: "programs" },
  { prefix: "/collections/courses", anchor: "programs" },
  { prefix: "/collections/users", anchor: "roles" },
  { prefix: "/collections/roles", anchor: "roles" },
  { prefix: "/collections/audit-logs", anchor: "audit-log" },
  { prefix: "/collections/media", anchor: "settings" },
] as const;

export function CMSGuideHelpButton() {
  const pathname = usePathname();
  const match = GUIDE_ANCHORS.find(({ prefix }) => pathname.includes(prefix));
  const href = `/admin/guide${match ? `#${match.anchor}` : ""}`;

  return (
    <Link className="terralearn-cms-help" href={href} aria-label="Learn more from documentation" title="Learn more from documentation">
      <span aria-hidden="true">?</span>
      <span className="terralearn-cms-help__tooltip" role="tooltip">Learn more from documentation</span>
    </Link>
  );
}

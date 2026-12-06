"use client";

import { ArrowLeft } from "lucide-react";
import { formatAdminURL } from "payload/shared";
import { Link, useConfig } from "@payloadcms/ui";
import { usePathname } from "next/navigation";

export function BackToCollectionList() {
  const pathname = usePathname();
  const {
    config: {
      routes: { admin: adminRoute },
    },
  } = useConfig();
  const routeSegments = pathname.slice(adminRoute.length).split("/").filter(Boolean);
  const collectionSlug = routeSegments[0] === "collections" ? routeSegments[1] : undefined;

  if (!collectionSlug) return null;

  const href = formatAdminURL({ adminRoute, path: `/collections/${collectionSlug}` });

  return (
    <Link className="terralearn-cms-back" href={href} aria-label="Back to collection list" title="Back to collection list">
      <ArrowLeft aria-hidden="true" size={18} />
      <span>Back to list</span>
    </Link>
  );
}

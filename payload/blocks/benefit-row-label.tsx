"use client";

import { useRowLabel } from "@payloadcms/ui";

export function BenefitRowLabel() {
  const { data, rowNumber } = useRowLabel<{ title?: string }>();
  const title = data?.title?.trim() || `Benefit ${String(rowNumber).padStart(2, "0")}`;
  return <span>{title}</span>;
}

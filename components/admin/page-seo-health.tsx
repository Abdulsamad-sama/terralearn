"use client";

import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import { useFormFields } from "@payloadcms/ui";
import { usePathname } from "next/navigation";
import { calculateSEOHealth, type SEOHealthStatus } from "@/components/payload/collections/seo-health";

function fieldValue(fields: Record<string, { value?: unknown }>, path: string): unknown {
  return fields[path]?.value;
}

function StatusIcon({ status }: { status: SEOHealthStatus }) {
  if (status === "good") return <CheckCircle2 aria-hidden="true" className="terralearn-seo-health__good" size={16} />;
  if (status === "bad") return <XCircle aria-hidden="true" className="terralearn-seo-health__bad" size={16} />;
  return <AlertTriangle aria-hidden="true" className="terralearn-seo-health__improvement" size={16} />;
}

export function PageSEOHealth() {
  const pathname = usePathname();
  const values = useFormFields(([fields]) => ({
    title: fieldValue(fields, "seo.metaTitle"),
    description: fieldValue(fields, "seo.metaDescription"),
    shareImage: fieldValue(fields, "seo.shareImage"),
    slug: fieldValue(fields, "slug"),
    sections: fieldValue(fields, "sections"),
  }));
  const checks = calculateSEOHealth({
    metaTitle: values.title,
    metaDescription: values.description,
    hasShareImage: typeof values.shareImage === "number" || (typeof values.shareImage === "object" && values.shareImage !== null),
    slug: typeof values.slug === "string" && values.slug ? values.slug : pathname.endsWith("/globals/home") ? "home" : "",
    sections: values.sections,
  });
  const counts = {
    good: checks.filter(({ status }) => status === "good").length,
    improvements: checks.filter(({ status }) => status === "improvement").length,
    bad: checks.filter(({ status }) => status === "bad").length,
  };

  return (
    <div className="field-type">
      <div className="field-label">SEO health</div>
      <div className="payload-seo-health__summary" aria-label="SEO health summary">
        <span><strong>{counts.good}</strong> Good</span>
        <span><strong>{counts.improvements}</strong> Improvements</span>
        <span><strong>{counts.bad}</strong> Bad</span>
      </div>
      <details className="payload-seo-health__details">
        <summary>See details</summary>
        <ul>
          {checks.map(({ id, label, status }) => (
            <li key={id} className="payload-seo-health__item">
              <StatusIcon status={status} />
              <span>{label}</span>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}

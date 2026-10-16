export type SEOHealthStatus = "good" | "improvement" | "bad";

export type SEOHealthCheck = {
  id: string;
  label: string;
  status: SEOHealthStatus;
};

export type SEOHealthInput = {
  metaTitle: unknown;
  metaDescription: unknown;
  hasShareImage: boolean;
  slug: unknown;
  sections: unknown;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function collectSEOSignals(value: unknown): { heroCount: number; internalLinkCount: number; imagesHaveAltText: boolean } {
  const signals = { heroCount: 0, internalLinkCount: 0, imagesHaveAltText: true };
  const visit = (entry: unknown): void => {
    if (Array.isArray(entry)) {
      entry.forEach(visit);
      return;
    }
    if (!isRecord(entry)) return;

    if (entry.blockType === "hero") signals.heroCount += 1;
    const fields = isRecord(entry.fields) ? entry.fields : null;
    const href = typeof entry.url === "string" ? entry.url : fields && typeof fields.url === "string" ? fields.url : null;
    if (href?.startsWith("/") && !href.startsWith("//")) {
      signals.internalLinkCount += 1;
    }
    for (const [key, child] of Object.entries(entry)) {
      if (["image", "logo", "photo"].includes(key) && child !== null && child !== undefined && child !== "") {
        if (isRecord(child)) {
          if (typeof child.altText !== "string" || !child.altText.trim()) signals.imagesHaveAltText = false;
        } else if (typeof child !== "number") {
          signals.imagesHaveAltText = false;
        }
      }
      visit(child);
    }
  };
  visit(value);
  return signals;
}

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function calculateSEOHealth(input: SEOHealthInput): SEOHealthCheck[] {
  const title = text(input.metaTitle);
  const description = text(input.metaDescription);
  const slug = text(input.slug);
  const signals = collectSEOSignals(input.sections);
  const hasFallbackH1 = slug.length > 0;
  const h1Count = signals.heroCount > 0 ? signals.heroCount : Number(hasFallbackH1);

  return [
    {
      id: "title",
      label: "Meta title is 30–60 characters",
      status: title.length >= 30 && title.length <= 60 ? "good" : title ? "improvement" : "bad",
    },
    {
      id: "description",
      label: "Meta description is 70–160 characters",
      status: description.length >= 70 && description.length <= 160 ? "good" : description ? "improvement" : "bad",
    },
    {
      id: "share-image",
      label: "Share image is set",
      status: input.hasShareImage ? "good" : "improvement",
    },
    {
      id: "slug",
      label: "Slug is lowercase and under 60 characters",
      status: /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && slug.length < 60 ? "good" : "bad",
    },
    {
      id: "h1",
      label: "Page has exactly one H1",
      status: h1Count === 1 ? "good" : "bad",
    },
    {
      id: "image-alt",
      label: "Page images have alt text",
      status: signals.imagesHaveAltText ? "good" : "bad",
    },
    {
      id: "internal-link",
      label: "Page includes an internal link",
      status: signals.internalLinkCount > 0 ? "good" : "improvement",
    },
  ];
}
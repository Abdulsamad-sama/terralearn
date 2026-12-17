import {
  BoldFeature,
  ItalicFeature,
  TextStateFeature,
  UnderlineFeature,
  lexicalEditor,
} from "@payloadcms/richtext-lexical";

export const sharedTextStateConfig = {
  color: {
    teal: { label: "Teal", css: { color: "#087d78" } },
    yellow: { label: "Yellow", css: { color: "#f6c94c" } },
    orange: { label: "Orange", css: { color: "#ef744f" } },
    ink: { label: "Deep Ink", css: { color: "#15353b" } },
    paper: { label: "Paper", css: { color: "#fffdf7" } },
    muted: { label: "Muted", css: { color: "#567176" } },
  },
  font: {
    serif: {
      label: "Display Serif (Gelasio)",
      css: { "font-family": "var(--font-gelasio), Georgia, 'Times New Roman', serif" },
    },
    sans: {
      label: "Body Sans (Geist)",
      css: { "font-family": "var(--font-geist-sans), Arial, sans-serif" },
    },
  },
  preset: {
    accentWords: {
      label: "Accent words",
      css: {
        color: "#087d78",
        "font-family": "var(--font-gelasio), Georgia, 'Times New Roman', serif",
        "font-style": "italic",
      },
    },
  },
};

export const inlineRichTextEditor = lexicalEditor({
  features: [
    BoldFeature(),
    ItalicFeature(),
    UnderlineFeature(),
    TextStateFeature({ state: sharedTextStateConfig }),
  ],
});

function collectNodeText(node: unknown, parts: string[]): void {
  if (!node || typeof node !== "object") return;
  const rec = node as Record<string, unknown>;
  if (typeof rec.text === "string") {
    parts.push(rec.text);
  }
  if (Array.isArray(rec.children)) {
    for (const child of rec.children) {
      collectNodeText(child, parts);
    }
    if (rec.type === "paragraph" || rec.type === "heading") {
      parts.push(" ");
    }
  }
}

export function extractPlainTextFromLexical(value: unknown): string {
  if (!value || typeof value !== "object") return "";
  const root = (value as Record<string, unknown>).root;
  if (!root || typeof root !== "object") return "";
  const parts: string[] = [];
  collectNodeText(root, parts);
  return parts.join("").replace(/\s+/g, " ").trim();
}

const DERIVED_FIELD_PAIRS = [
  ["headingRich", "heading"],
  ["subheadingRich", "subheading"],
  ["noteRich", "note"],
  ["titleRich", "title"],
  ["descriptionRich", "description"],
  ["textRich", "text"],
  ["nameRich", "name"],
  ["roleRich", "role"],
] as const;

function applyDerivedPlainText(target: Record<string, unknown>): void {
  for (const [richKey, plainKey] of DERIVED_FIELD_PAIRS) {
    if (richKey in target && target[richKey] != null) {
      const derived = extractPlainTextFromLexical(target[richKey]);
      if (derived.length > 0) {
        target[plainKey] = derived;
      }
    }
  }
}

/**
 * Derives plain-text fields from inline Lexical fields in beforeValidate
 * so SEO, section labels, and publish gates continue working seamlessly.
 */
export function derivePlainTextSections<T>(sections: T): T {
  if (!Array.isArray(sections)) return sections;
  return sections.map((section) => {
    if (!section || typeof section !== "object") return section;
    const copy = { ...(section as Record<string, unknown>) };
    applyDerivedPlainText(copy);
    if (Array.isArray(copy.cards)) {
      copy.cards = copy.cards.map((card) => {
        if (!card || typeof card !== "object") return card;
        const cardCopy = { ...(card as Record<string, unknown>) };
        applyDerivedPlainText(cardCopy);
        return cardCopy;
      });
    }
    return copy;
  }) as unknown as T;
}


/**
 * lib/email/lexical-to-html.ts
 *
 * Minimal, XSS-safe converter from Payload Lexical JSON to email-friendly HTML.
 * Escapes all text nodes and allows only safe HTTP(S)/mailto links.
 */

type LexicalNode = {
  type?: string;
  tag?: string;
  text?: string;
  format?: number | string;
  listType?: string;
  fields?: { url?: string; linkType?: string };
  url?: string;
  children?: LexicalNode[];
};

const FORMAT_BOLD = 1;
const FORMAT_ITALIC = 2;
const FORMAT_STRIKETHROUGH = 4;
const FORMAT_UNDERLINE = 8;

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeHref(raw: string | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (/^(https?:|mailto:)/i.test(trimmed)) return trimmed;
  return null;
}

function renderNode(node: LexicalNode): string {
  if (node.type === "text") {
    let html = escapeHtml(node.text ?? "");
    const format = typeof node.format === "number" ? node.format : 0;
    if (format & FORMAT_BOLD) html = `<strong>${html}</strong>`;
    if (format & FORMAT_ITALIC) html = `<em>${html}</em>`;
    if (format & FORMAT_UNDERLINE) html = `<u>${html}</u>`;
    if (format & FORMAT_STRIKETHROUGH) html = `<s>${html}</s>`;
    return html;
  }

  if (node.type === "linebreak") return "<br />";

  const inner = Array.isArray(node.children) ? node.children.map(renderNode).join("") : "";

  switch (node.type) {
    case "root":
      return inner;
    case "paragraph":
      return `<p style="margin:0 0 16px;font-size:16px;line-height:1.65;color:#17211d;">${inner || "&nbsp;"}</p>`;
    case "heading": {
      const tag = node.tag === "h1" || node.tag === "h2" || node.tag === "h3" || node.tag === "h4" ? node.tag : "h2";
      const size = tag === "h1" ? "26px" : tag === "h2" ? "22px" : "18px";
      return `<${tag} style="margin:24px 0 12px;font-size:${size};line-height:1.3;color:#143b32;">${inner}</${tag}>`;
    }
    case "quote":
      return `<blockquote style="margin:16px 0;padding:8px 16px;border-left:3px solid #267453;color:#31584b;">${inner}</blockquote>`;
    case "list": {
      const listTag = node.listType === "number" ? "ol" : "ul";
      return `<${listTag} style="margin:0 0 16px;padding-left:24px;font-size:16px;line-height:1.65;color:#17211d;">${inner}</${listTag}>`;
    }
    case "listitem":
      return `<li style="margin:0 0 6px;">${inner}</li>`;
    case "link":
    case "autolink": {
      const href = safeHref(node.fields?.url ?? node.url);
      if (!href) return inner;
      return `<a href="${escapeHtml(href)}" style="color:#176b52;text-decoration:underline;">${inner}</a>`;
    }
    case "horizontalrule":
      return `<hr style="border:none;border-top:1px solid #e5ebe8;margin:24px 0;" />`;
    default:
      return inner;
  }
}

export function lexicalToEmailHtml(value: unknown): string {
  if (typeof value !== "object" || value === null) return "";
  const root = Reflect.get(value, "root");
  if (typeof root !== "object" || root === null) return "";
  return renderNode(root as LexicalNode);
}


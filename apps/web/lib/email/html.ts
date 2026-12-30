import { escapeHtml } from "./lexical-to-html";

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SERVER_URL ?? "https://www.terralearn.org").replace(/\/+$/, "");
}

function absoluteUrl(url: string, baseUrl?: string): string {
  const base = (baseUrl ?? siteUrl()).replace(/\/+$/, "");
  return url.startsWith("/") ? `${base}${url}` : url;
}

/** Mail clients require absolute image/link URLs and inline responsive sizing. */
export function absolutizeEmailHtml(html: string, baseUrl?: string): string {
  return html
    .replace(
      /(src|href)="(\/[^"]*)"/g,
      (_, attr: string, url: string) => `${attr}="${escapeHtml(absoluteUrl(url, baseUrl))}"`,
    )
    .replace(/<img /g, '<img style="max-width:100%;height:auto;" ');
}

export function renderBannerHtml(image: unknown, link?: string | null, baseUrl?: string): string {
  if (!image || typeof image !== "object") return "";
  const url = Reflect.get(image, "url");
  const altText = Reflect.get(image, "altText");
  if (typeof url !== "string" || !url) return "";
  const alt = typeof altText === "string" ? altText : "";
  const img = `<img src="${escapeHtml(absoluteUrl(url, baseUrl))}" alt="${escapeHtml(alt)}" width="100%" style="display:block;width:100%;height:auto;border:0;margin:0 0 16px;border-radius:8px;">`;
  return link && /^https?:\/\//i.test(link) ? `<a href="${escapeHtml(link)}">${img}</a>` : img;
}


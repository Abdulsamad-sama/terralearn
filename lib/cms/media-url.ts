/**
 * mediaSrc — normalize a Payload Media URL for use with next/image.
 *
 * WHY THIS EXISTS
 * ---------------
 * Payload stores Media URLs as absolute strings, e.g.:
 *   http://localhost:3000/api/media/file/photo.png
 *
 * When that value is passed directly to <Image src={...}>, Next.js's image
 * optimizer fetches the upstream URL over the network.  On the same host,
 * "localhost" resolves to 127.0.0.1 — a private IP — and Next 16 rejects it:
 *   "upstream image response failed for 'http://localhost:3000/...' — hostname
 *    resolved to private IP ['127.0.0.1']"
 *
 * The fix: when the URL's origin matches NEXT_PUBLIC_SERVER_URL we strip the
 * origin and return just the pathname + search string (a relative path like
 * /api/media/file/photo.png).  next/image accepts relative paths directly and
 * serves them without an upstream network fetch.
 *
 * RULES
 * -----
 * - null / undefined / "": return null (no image).
 * - Already a relative path (starts with "/" but not "//"): return unchanged.
 * - Same-origin absolute URL: return pathname + search.
 * - Everything else (foreign host, protocol-relative "//host/x", malformed):
 *   return unchanged — never remap a foreign URL to a local path.
 */
export function mediaSrc(url: string | null | undefined): string | null {
  if (!url) return null;

  // Already a plain relative path — safe as-is.
  if (url.startsWith("/") && !url.startsWith("//")) return url;

  // Parse the incoming URL.  If it is not a valid absolute http(s) URL, leave
  // it unchanged (covers protocol-relative "//…" and malformed strings).
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return url;
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return url;

  // Parse the env value.  Missing or malformed → cannot compare, leave as-is.
  const envRaw = process.env.NEXT_PUBLIC_SERVER_URL;
  if (!envRaw) return url;
  let envUrl: URL;
  try {
    // Tolerate a trailing slash in the env value.
    envUrl = new URL(envRaw.replace(/\/$/, ""));
  } catch {
    return url;
  }

  // Compare origins case-insensitively (host is already lowercase in URL).
  const sameOrigin =
    parsed.protocol === envUrl.protocol &&
    parsed.hostname.toLowerCase() === envUrl.hostname.toLowerCase() &&
    parsed.port === envUrl.port;

  if (!sameOrigin) return url;

  // Strip the origin; keep pathname + search (drop hash — not useful for images).
  return parsed.pathname + parsed.search;
}


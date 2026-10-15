const INTERNAL_PATHS = new Set([
  "about", "categories", "contact", "courses", "explore", "get-involved",
  "impact", "partners", "schools-partners",
]);

export function safePageLink(value: unknown): true | string {
  if (typeof value !== "string" || value.length === 0 || value.length > 2048) {
    return "Enter an HTTPS URL or an approved internal path.";
  }
  if (/[\\\u0000-\u001f]/.test(value) || value.startsWith("//")) {
    return "Protocol-relative and malformed URLs are not allowed.";
  }
    if (value.startsWith("mailto:")) {
      const address = value.slice("mailto:".length);
      return /^[^\s@?]+@[^\s@?]+\.[^\s@?]+$/.test(address)
        ? true
        : "Enter a valid email link.";
    }
    if (value.startsWith("/")) {
    let pathname: string;
    try {
      pathname = new URL(value, "https://terralearn.invalid").pathname;
    } catch {
      return "Enter a valid internal path.";
    }
    const route = pathname.split("/").filter(Boolean)[0];
    if (route === undefined || INTERNAL_PATHS.has(route)) return true;
    return "Choose an approved internal TerraLearn route.";
  }
  if (!value.includes(":") && !value.startsWith(".")) {
    const route = value.split(/[/?#]/, 1)[0];
    return route && INTERNAL_PATHS.has(route)
      ? true
      : "Choose an approved internal TerraLearn route.";
  }
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || !url.hostname || url.username || url.password) {
      return "External links must use HTTPS and cannot include credentials.";
    }
    if (url.hostname.includes("terralearn.org") && url.hostname !== "terralearn.org" && !url.hostname.endsWith(".terralearn.org")) {
      return "This URL uses a lookalike TerraLearn hostname.";
    }
    return true;
  } catch {
    return "Enter an HTTPS URL or an approved internal path.";
  }
}

export const ADMIN_ROUTE = "/admin" as const;

/**
 * Returns ADMIN_ROUTE concatenated with the given path, ensuring
 * exactly one slash separates them. Safe for both server and client.
 */
export function adminPath(path = ""): string {
  if (!path) return ADMIN_ROUTE;
  const trimmed = path.startsWith("/") ? path.slice(1) : path;
  if (!trimmed) return ADMIN_ROUTE;
  return `${ADMIN_ROUTE}/${trimmed}`;
}


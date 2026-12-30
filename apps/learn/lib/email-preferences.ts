import "server-only";

export const EMAIL_CHOICES = [
  ["newsletter", "Newsletter"],
  ["launch", "Launch updates"],
  ["pricing", "Offers and pricing"],
  ["announcements", "Announcements"],
] as const;

function request(path: string, init?: RequestInit) {
  const base = (process.env.NEXT_PUBLIC_WEBSITE_URL ?? "https://www.terralearn.org").replace(/\/+$/, "");
  const secret = process.env.INTERNAL_API_SECRET;
  if (!secret) throw new Error("INTERNAL_API_SECRET is not set");
  return fetch(`${base}/api/internal/preferences${path}`, {
    ...init,
    cache: "no-store",
    headers: { authorization: `Bearer ${secret}`, "content-type": "application/json" },
  });
}

export async function loadEmailPreferences(email: string): Promise<Record<string, boolean> | null> {
  try {
    const response = await request(`?email=${encodeURIComponent(email)}`);
    return response.ok ? ((await response.json()) as Record<string, boolean>) : null;
  } catch {
    return null;
  }
}

export async function storeEmailPreferences(email: string, types: string[]): Promise<boolean> {
  try {
    return (await request("", { method: "POST", body: JSON.stringify({ email, types }) })).ok;
  } catch {
    return false;
  }
}


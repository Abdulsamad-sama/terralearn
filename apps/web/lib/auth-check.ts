import "server-only";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}

export async function requireEditor(): Promise<string> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.user.role !== "ADMIN" && session.user.role !== "EDITOR") redirect("/");
  return session.user.id;
}

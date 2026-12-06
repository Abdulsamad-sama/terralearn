import "server-only";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import type { UserRole } from "@prisma/client";

export async function requireRole(...roles: UserRole[]): Promise<string> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  const role = session.user.role as UserRole | null;
  if (!role || !roles.includes(role)) redirect("/");
  return session.user.id;
}

export async function getSession() {
  const headersList = await headers();
  return await auth.api.getSession({
    headers: headersList,
  });
}

export async function requireAdmin() {
  return requireRole("ADMIN");
}

export async function requireEditor() {
  return requireRole("ADMIN", "EDITOR");
}

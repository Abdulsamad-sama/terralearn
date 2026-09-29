import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export async function requireAdmin() {
  const headersList = await headers();
  const session = await auth.api.getSession({
    headers: headersList,
  });
  
  if (!session || session.user.role !== "ADMIN") {
    throw new Error("Unauthorized: ADMIN role required");
  }
  
  return session;
}

export async function requireEditor() {
  const headersList = await headers();
  const session = await auth.api.getSession({
    headers: headersList,
  });
  
  if (!session || (session.user.role !== "ADMIN" && session.user.role !== "EDITOR")) {
    throw new Error("Unauthorized: ADMIN or EDITOR role required");
  }
  
  return session;
}

export async function getSession() {
  const headersList = await headers();
  return await auth.api.getSession({
    headers: headersList,
  });
}

import "server-only";
import { redirect } from "next/navigation";
import { prisma } from "@terralearn/db";
import { loadLmsActor } from "@terralearn/lms";
import type { LmsActor } from "@terralearn/auth";
import { getSession } from "./session";

export interface CurrentAccount {
  actor: LmsActor;
  name: string;
  email: string;
  /** "NGO" for organisations, "SCHOOL" for schools, null when not in one. */
  organisationType: "SCHOOL" | "NGO" | null;
}

/** The signed-in person with their LMS role, or null when nobody is signed in. */
export async function getCurrentAccount(): Promise<CurrentAccount | null> {
  const session = await getSession();
  const userId = session?.user?.id;
  if (!userId) return null;

  const actor = await loadLmsActor(userId);
  if (!actor) return null;

  const school = actor.schoolMembership
    ? await prisma.school.findUnique({
        where: { id: actor.schoolMembership.schoolId },
        select: { type: true },
      })
    : null;

  return {
    actor,
    name: session.user.name,
    email: session.user.email,
    organisationType: school?.type ?? null,
  };
}

/** Sends people who are not signed in to the log-in page. */
export async function requireAccount(): Promise<CurrentAccount> {
  const account = await getCurrentAccount();
  if (!account) redirect("/log-in");
  return account;
}

/** Where someone should land after logging in. */
export function homePathFor(account: CurrentAccount | null): string {
  if (!account) return "/log-in";
  if (account.actor.role === "UNASSIGNED") return "/sign-up";
  return "/dashboard";
}

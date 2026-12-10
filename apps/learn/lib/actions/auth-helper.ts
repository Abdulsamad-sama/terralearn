import { loadLmsActor } from "@terralearn/lms";
import type { LmsActor } from "@terralearn/auth";
import { getSession } from "../session";

export class UnauthenticatedError extends Error {
  constructor() {
    super("Unauthenticated");
  }
}

export async function requireLmsActor(): Promise<LmsActor> {
  const session = await getSession();
  const userId = session?.user?.id;
  if (!userId) {
    throw new UnauthenticatedError();
  }

  const actor = await loadLmsActor(userId);
  if (!actor) {
    throw new UnauthenticatedError();
  }
  return actor;
}


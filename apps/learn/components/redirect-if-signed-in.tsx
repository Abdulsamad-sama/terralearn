import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentAccount, homePathFor } from "@/lib/account";

async function Check(): Promise<null> {
  const account = await getCurrentAccount();
  if (account && account.actor.role !== "UNASSIGNED") redirect(homePathFor(account));
  return null;
}

/** Sends people who are already signed in straight to their dashboard. */
export function RedirectIfSignedIn() {
  return (
    <Suspense fallback={null}>
      <Check />
    </Suspense>
  );
}

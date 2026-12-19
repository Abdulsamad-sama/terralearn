"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      className="signout"
      onClick={async () => {
        await authClient.signOut();
        router.replace("/log-in");
        router.refresh();
      }}
    >
      Log out
    </button>
  );
}

"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { GoogleIcon } from "../icons";

/** Continues with Google, then comes back to `callbackURL`. */
export function GoogleButton({ callbackURL }: { callbackURL: string }) {
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      className="btn sec wide"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        await authClient.signIn.social({ provider: "google", callbackURL });
        setBusy(false);
      }}
    >
      <GoogleIcon /> Continue with Google
    </button>
  );
}

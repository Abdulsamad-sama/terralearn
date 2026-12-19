import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentAccount, homePathFor } from "@/lib/account";

async function SendHome(): Promise<null> {
  redirect(homePathFor(await getCurrentAccount()));
}

export default function Home() {
  return (
    <Suspense fallback={null}>
      <SendHome />
    </Suspense>
  );
}

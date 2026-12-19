import { Suspense } from "react";
import { redirect } from "next/navigation";

async function Forward({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<null> {
  const { code } = await searchParams;
  const value = typeof code === "string" ? code : "";
  redirect(`/sign-up?type=school&role=teacher${value ? `&code=${encodeURIComponent(value)}` : ""}`);
}

/** Teacher invite links (/join?code=…) open sign-up with the code filled in. */
export default function JoinPage({ searchParams }: PageProps<"/join">) {
  return (
    <Suspense fallback={null}>
      <Forward searchParams={searchParams} />
    </Suspense>
  );
}

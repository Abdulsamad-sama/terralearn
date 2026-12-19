import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell, ToSignUp } from "@/components/auth-shell";
import { ResetPasswordForm } from "@/components/forms/password-reset-forms";

export const metadata: Metadata = { title: "Choose a new password" };

async function WithToken({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  const { token } = await searchParams;
  return <ResetPasswordForm token={typeof token === "string" ? token : ""} />;
}

export default function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  return (
    <AuthShell cast={["nini", "keny"]} aside={<ToSignUp />}>
      <h1 className="title">Choose a new password</h1>
      <p className="lead">Pick something you’ll remember.</p>
      <Suspense fallback={null}>
        <WithToken searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}

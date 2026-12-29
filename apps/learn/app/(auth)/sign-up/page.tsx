import type { Metadata } from "next";
import { publicPage } from "@/lib/seo";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { ACCOUNT_TYPES, SCHOOL_ROLES, type AccountType, type SchoolRole } from "@terralearn/lms/options";
import { AuthShell, ToLogIn } from "@/components/auth-shell";
import { SignUpFlow } from "@/components/forms/sign-up-flow";
import { getCurrentAccount, homePathFor } from "@/lib/account";
import { ACCOUNT_TYPE_COPY } from "@/lib/brand";
import { isGoogleEnabled } from "@/lib/google";

export const metadata: Metadata = publicPage(
  "/sign-up",
  "Sign up",
  "Create a free TerraLearn account for your family, school or organisation.",
);

type Params = Record<string, string | string[] | undefined>;

function one(params: Params, key: string): string {
  const v = params[key];
  return typeof v === "string" ? v : "";
}

/** Website buttons link here with ?type=parent|school|org to preselect the account type. */
function readType(params: Params): AccountType | null {
  return ACCOUNT_TYPES.find((t) => t === one(params, "type")) ?? null;
}

function readSchoolRole(params: Params): SchoolRole | null {
  return SCHOOL_ROLES.find((r) => r.value === one(params, "role"))?.value ?? null;
}

async function Flow({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams;
  const account = await getCurrentAccount();
  if (account && account.actor.role !== "UNASSIGNED") redirect(homePathFor(account));
  const code = one(params, "code");
  const type = readType(params) ?? (code ? "school" : null);
  return (
    <SignUpFlow
      initialType={type}
      initialSchoolRole={readSchoolRole(params) ?? (code ? "teacher" : null)}
      inviteCode={code}
      googleEnabled={isGoogleEnabled()}
      signedIn={account ? { name: account.name, email: account.email } : null}
    />
  );
}

export default function SignUpPage({ searchParams }: PageProps<"/sign-up">) {
  return (
    <AuthShell cast={ACCOUNT_TYPE_COPY.parent.cast} aside={<ToLogIn />}>
      <Suspense fallback={null}>
        <Flow searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}

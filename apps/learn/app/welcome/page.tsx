import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { OrganisationOnboarding, type OrganisationStep } from "@/components/onboarding/organisation-onboarding";
import { ParentOnboarding } from "@/components/onboarding/parent-onboarding";
import { requireAccount } from "@/lib/account";

export const metadata: Metadata = { title: "Set up your account" };

const ORG_STEPS: OrganisationStep[] = ["about", "size", "goals", "reach", "upload", "invite"];

async function Setup({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { step } = await searchParams;
  const account = await requireAccount();
  const { role } = account.actor;
  if (role === "UNASSIGNED") redirect("/sign-up");

  if (role === "PARENT") {
    return <ParentOnboarding startAt={step === "interests" ? "interests" : "children"} />;
  }
  if (role === "SCHOOL_ADMIN" && account.organisationType) {
    const startAt = ORG_STEPS.find((s) => s === step);
    return <OrganisationOnboarding kind={account.organisationType === "NGO" ? "org" : "school"} startAt={startAt} />;
  }
  redirect("/dashboard");
}

/** The few questions after sign-up. Dashboard buttons reopen single steps with ?step=… */
export default function WelcomePage({ searchParams }: PageProps<"/welcome">) {
  return (
    <Suspense fallback={null}>
      <Setup searchParams={searchParams} />
    </Suspense>
  );
}

import type { Metadata } from "next";
import { publicPage } from "@/lib/seo";
import { AuthShell, LeafTitle, ToSignUp } from "@/components/auth-shell";
import { LogInForm } from "@/components/forms/log-in-form";
import { LogInTabs } from "@/components/log-in-tabs";
import { RedirectIfSignedIn } from "@/components/redirect-if-signed-in";
import { isGoogleEnabled } from "@/lib/google";

export const metadata: Metadata = publicPage(
  "/log-in",
  "Log in",
  "Log in to your TerraLearn family, teacher, school or organisation account.",
);

export default function LogInPage() {
  return (
    <AuthShell cast={["damy", "taiwo", "nini"]} aside={<ToSignUp />}>
      <RedirectIfSignedIn />
      <LeafTitle text="Welcome back!" />
      <p className="lead">Log in to your TerraLearn account.</p>
      <LogInTabs current="adult" />
      <LogInForm googleEnabled={isGoogleEnabled()} />
    </AuthShell>
  );
}

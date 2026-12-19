import type { Metadata } from "next";
import { AuthShell, LeafTitle, ToSignUp } from "@/components/auth-shell";
import { LearnerLogInForm } from "@/components/forms/log-in-form";
import { InfoIcon } from "@/components/icons";
import { LogInTabs } from "@/components/log-in-tabs";
import { RedirectIfSignedIn } from "@/components/redirect-if-signed-in";

export const metadata: Metadata = { title: "Learner log in" };

export default function LearnerLogInPage() {
  return (
    <AuthShell cast={["ayo", "taiwo", "keny"]} aside={<ToSignUp />}>
      <RedirectIfSignedIn />
      <LeafTitle text="Welcome back!" />
      <p className="lead">Ready for today’s adventure?</p>
      <LogInTabs current="learner" />
      <LearnerLogInForm />
      <div className="note mt">
        <InfoIcon />
        <span>Forgot your code or password? Ask your parent or teacher. They can find it on their dashboard.</span>
      </div>
    </AuthShell>
  );
}

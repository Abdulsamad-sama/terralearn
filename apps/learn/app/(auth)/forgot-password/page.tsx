import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell, ToSignUp } from "@/components/auth-shell";
import { ForgotPasswordForm } from "@/components/forms/password-reset-forms";
import { ArrowLeftIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Forgot password" };

export default function ForgotPasswordPage() {
  return (
    <AuthShell cast={["nini", "keny"]} aside={<ToSignUp />}>
      <Link className="back" href="/log-in"><ArrowLeftIcon /> Back to log in</Link>
      <h1 className="title">Forgot your password?</h1>
      <p className="lead">No problem. Enter your email and we’ll send you a link to choose a new one.</p>
      <ForgotPasswordForm />
    </AuthShell>
  );
}

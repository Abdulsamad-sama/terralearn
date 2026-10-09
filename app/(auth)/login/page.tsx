import { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "TerraLearn CMS Staff Login",
  description: "Staff login for TerraLearn CMS administrators and editors.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="flex min-h-100 items-center justify-center">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}

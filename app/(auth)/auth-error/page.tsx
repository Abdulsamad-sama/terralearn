"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { Suspense } from "react";
import { buttonVariants } from "@/components/ui/button-variants";

function AuthErrorContent() {
  const searchParams = useSearchParams();
  const error = searchParams.get("error");

  let title = "Authentication Error";
  let message = "We encountered an unexpected error during authentication. Please try again.";

  if (error === "state_mismatch") {
    title = "Session Expired or Invalid";
    message = "Your authentication session may have expired, or cookies were blocked. Please ensure you allow cookies and try signing in again.";
  } else if (error === "invalid_code") {
    title = "Invalid Verification Code";
    message = "The code you entered is incorrect or has expired. Please try again or request a new code.";
  } else if (error) {
    message = `An error occurred: ${error}. Please try again or contact support if the issue persists.`;
  }

  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl border border-red-100 text-center space-y-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
          <AlertCircle className="h-8 w-8 text-red-600" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
          <p className="text-gray-500">{message}</p>
          {error === "state_mismatch" && (
            <p className="text-xs text-gray-400 mt-2">
              (Technical details: {error})
            </p>
          )}
        </div>

        <div className="flex flex-col gap-3 pt-4">
          <Link href="/login" className={buttonVariants({ variant: "default", className: "w-full bg-teal-600 hover:bg-teal-700 text-white" })}>
            Try Again
          </Link>
          <Link href="/" className={buttonVariants({ variant: "outline", className: "w-full" })}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AuthErrorPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div></div>}>
      <AuthErrorContent />
    </Suspense>
  );
}

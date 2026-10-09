"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import Link from "next/link";
import { toast } from "sonner";
import { AlertCircle, Loader2, KeyRound } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // @ts-expect-error better-auth plugin method not inferred
    const { error: resetError } = await authClient.forgetPassword({
      email,
      redirectTo: "/reset-password",
    });

    if (resetError) {
      setError(resetError.message || "Failed to send reset email");
      toast.error("Failed to send reset email", {
        description: resetError.message,
      });
    } else {
      setSuccess(true);
      toast.success("Reset email sent!", {
        description: "Please check your inbox.",
      });
    }
    setLoading(false);
  };

  if (success) {
    return (
      <div className="text-center space-y-4">
        <div className="mx-auto w-12 h-12 rounded-full bg-teal-100 flex items-center justify-center text-teal-700">
          <KeyRound className="w-6 h-6" aria-hidden="true" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-gray-900">
          Check your email
        </h2>
        <p className="text-sm text-gray-600">
          We&apos;ve sent a password reset link to <span className="font-semibold text-gray-900">{email}</span>.
        </p>
        <p className="text-xs text-gray-500">
          Please check your inbox and follow the link to complete resetting your password.
        </p>
        <div className="pt-4">
          <Link href="/login" className="text-sm font-semibold text-teal-700 hover:text-teal-800 hover:underline">
            Return to staff sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="text-center space-y-1.5">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
          Reset Password
        </h1>
        <p className="text-sm text-gray-600 max-w-sm mx-auto">
          Enter your staff email address and we&apos;ll send you a password reset link.
        </p>
      </div>

      <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm flex items-start gap-2.5" role="alert">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <div>
          <Label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">
            Email address
          </Label>
          <Input
            id="email"
            type="email"
            required
            autoFocus
            placeholder="staff@terralearn.org"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
            className="w-full"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 active:bg-teal-900 text-white py-2.5 px-4 text-sm font-semibold shadow-md shadow-teal-700/20 hover:shadow-lg transition-all focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Sending reset link...</span>
            </>
          ) : (
            <span>Send Reset Link</span>
          )}
        </button>
      </form>
      
      <p className="mt-6 text-center text-sm text-gray-600">
        Remember your password?{" "}
        <Link href="/login" className="font-semibold text-teal-700 hover:text-teal-800 hover:underline transition-colors">
          Sign in
        </Link>
      </p>
    </>
  );
}

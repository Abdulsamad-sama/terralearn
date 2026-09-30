"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import Link from "next/link";
import { toast } from "sonner";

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
      <div className="text-center">
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-gray-900">
          Check your email
        </h2>
        <p className="mt-4 text-sm text-gray-600">
          We&apos;ve sent a password reset link to <span className="font-semibold">{email}</span>.
        </p>
        <p className="mt-2 text-sm text-gray-600">
          Please check your inbox and click the link to reset your password.
        </p>
        <div className="mt-8">
          <Link href="/login" className="text-teal-600 hover:text-teal-500 font-semibold text-sm">
            Return to sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <div>
        <h2 className="mt-2 text-center text-3xl font-bold tracking-tight text-gray-900">
          Reset password
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Enter your email address and we&apos;ll send you a link to reset your password.
        </p>
      </div>
      <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
            {error}
          </div>
        )}
        <div>
          <label className="block text-sm font-medium text-gray-700" htmlFor="email">
            Email address
          </label>
          <input
            id="email"
            type="email"
            required
            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 shadow-sm focus:border-teal-500 focus:outline-none focus:ring-teal-500 sm:text-sm"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div>
          <button
            type="submit"
            disabled={loading}
            className="flex w-full justify-center rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 disabled:opacity-50"
          >
            {loading ? "Sending link..." : "Send reset link"}
          </button>
        </div>
      </form>
      
      <p className="mt-4 text-center text-sm text-gray-600">
        Remember your password?{" "}
        <Link href="/login" className="font-semibold text-teal-600 hover:text-teal-500">
          Sign in
        </Link>
      </p>
    </>
  );
}

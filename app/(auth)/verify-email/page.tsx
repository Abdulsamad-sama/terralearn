"use client";

import { useState, useRef, useEffect, KeyboardEvent, ClipboardEvent, Suspense } from "react";
import { emailOtp } from "@/lib/auth-client";
import { useSearchParams, useRouter } from "next/navigation";
// import Link from "next/link";
import { ArrowLeft } from "lucide-react";

function VerifyEmailForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultEmail = searchParams.get("email") || "";
  const callbackUrl = searchParams.get("callbackUrl") || "/admin";

  const [email, setEmail] = useState(defaultEmail);
  const [step, setStep] = useState<"request" | "verify">(defaultEmail ? "verify" : "request");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // OTP state
  const [otpParts, setOtpParts] = useState(["", "", "", "", "", ""]);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Timers
  const [countdown, setCountdown] = useState(300); // 5 mins
  const [resendCooldown, setResendCooldown] = useState(60); // 60 seconds

  const hasRequested = useRef(false);

  // Automatically request OTP if email is provided via query param
  useEffect(() => {
    if (defaultEmail && step === "verify" && !hasRequested.current) {
      hasRequested.current = true;
      handleRequestOtp(defaultEmail);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultEmail, step]);

  useEffect(() => {
    if (step === "verify" && countdown > 0) {
      const timer = setInterval(() => setCountdown(c => c - 1), 1000);
      return () => clearInterval(timer);
    }
  }, [step, countdown]);

  useEffect(() => {
    if (step === "verify" && resendCooldown > 0) {
      const timer = setInterval(() => setResendCooldown(c => c - 1), 1000);
      return () => clearInterval(timer);
    }
  }, [step, resendCooldown]);

  async function handleRequestOtp(targetEmail: string = email) {
    if (!targetEmail) {
      setError("Please enter an email address");
      return;
    }
    setLoading(true);
    setError("");

    const { error: sendError } = await emailOtp.sendVerificationOtp({
      email: targetEmail,
      type: "email-verification"
    });

    if (sendError) {
      setError(sendError.message || "Failed to send code");
      setLoading(false);
      return;
    }

    setStep("verify");
    setCountdown(300);
    setResendCooldown(60);
    setLoading(false);
  };

  const handleOtpChange = (index: number, value: string) => {
    if (!/^[0-9]*$/.test(value)) return;
    const newOtpParts = [...otpParts];
    newOtpParts[index] = value.slice(-1);
    setOtpParts(newOtpParts);

    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otpParts[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").replace(/[^0-9]/g, "").slice(0, 6);
    if (pastedData) {
      const newOtpParts = [...otpParts];
      for (let i = 0; i < pastedData.length; i++) {
        const char = pastedData[i];
        if (char !== undefined) {
          newOtpParts[i] = char;
        }
      }
      setOtpParts(newOtpParts);
      if (pastedData.length < 6) {
        otpRefs.current[pastedData.length]?.focus();
      } else {
        otpRefs.current[5]?.focus();
      }
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const otp = otpParts.join("");
    if (otp.length < 6) {
      setError("Please enter all 6 digits");
      return;
    }

    setLoading(true);
    setError("");

    const { error: verifyError } = await emailOtp.verifyEmail({
      email,
      otp
    });

    if (verifyError) {
      setError(verifyError.message || "Invalid or expired verification code");
      setLoading(false);
      return;
    }

    setSuccess(true);
    setTimeout(() => {
      router.push(callbackUrl);
      router.refresh();
    }, 2000);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  if (success) {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Email Verified!</h2>
        <p className="text-gray-600 mb-6">Your email address has been successfully verified.</p>
        <p className="text-sm text-gray-500">Redirecting...</p>
      </div>
    );
  }

  if (step === "verify") {
    return (
      <>
        <div className="mb-4">
          <button
            onClick={() => setStep("request")}
            className="flex items-center text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Use a different email
          </button>
        </div>
        <div>
          <h2 className="mt-2 text-center text-3xl font-bold tracking-tight text-gray-900">
            Verify your email
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            We&apos;ve sent a 6-digit verification code to <span className="font-semibold text-gray-900">{email}</span>
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleVerifyOtp}>
          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
              {error}
            </div>
          )}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 text-center mb-4">
                Verification Code
              </label>
              <div className="flex justify-center gap-2 sm:gap-3">
                {otpParts.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => { otpRefs.current[index] = el; }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                    onPaste={handleOtpPaste}
                    className="w-10 h-12 sm:w-12 sm:h-14 text-center text-xl sm:text-2xl font-mono font-semibold rounded-lg border border-gray-300 focus:border-teal-500 focus:ring-teal-500 shadow-sm outline-none transition-colors"
                  />
                ))}
              </div>

              <div className="mt-8 flex flex-col items-center justify-center gap-2 text-sm text-gray-500">
                {countdown > 0 ? (
                  <p>Code expires in <span className="font-medium text-gray-900">{formatTime(countdown)}</span></p>
                ) : (
                  <p className="text-red-500">Code expired</p>
                )}

                <p>
                  Didn&apos;t receive it?{" "}
                  <button
                    type="button"
                    onClick={() => handleRequestOtp()}
                    disabled={resendCooldown > 0 || loading}
                    className="font-semibold text-teal-600 hover:text-teal-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend code"}
                  </button>
                </p>
              </div>
            </div>
          </div>
          <div>
            <button
              type="submit"
              disabled={loading || otpParts.join("").length < 6}
              className="flex w-full justify-center rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? "Verifying..." : "Verify email"}
            </button>
          </div>
        </form >
      </>
    );
  }

  return (
    <>
      <div>
        <h2 className="mt-2 text-center text-3xl font-bold tracking-tight text-gray-900">
          Verify Email
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Enter your email to receive a verification code
        </p>
      </div>
      <form className="mt-8 space-y-6" onSubmit={(e) => { e.preventDefault(); handleRequestOtp(); }}>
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
            className="form-input mt-1"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <button
            type="submit"
            disabled={loading || !email}
            className="flex w-full justify-center rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 disabled:opacity-50 transition-colors"
          >
            {loading ? "Sending..." : "Send Verification Code"}
          </button>
        </div>
      </form>
    </>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="flex min-h-[400px] items-center justify-center">Loading...</div>}>
      <VerifyEmailForm />
    </Suspense>
  );
}

"use client";

import { Suspense, useState, useRef, useEffect, KeyboardEvent, ClipboardEvent } from "react";
import { emailOtp } from "@/lib/auth-client";
import { useSearchParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

function VerifyEmailForm() {
  const [otpParts, setOtpParts] = useState(["", "", "", "", "", ""]);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(300);
  const [resendCooldown, setResendCooldown] = useState(0);

  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";
  const email = searchParams.get("email") || "";

  useEffect(() => {
    if (countdown > 0) {
      const timer = setInterval(() => setCountdown(c => c - 1), 1000);
      return () => clearInterval(timer);
    }
  }, [countdown]);

  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setInterval(() => setResendCooldown(c => c - 1), 1000);
      return () => clearInterval(timer);
    }
  }, [resendCooldown]);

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
        newOtpParts[i] = pastedData[i];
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

    router.push(callbackUrl);
    router.refresh();
  };

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    setLoading(true);
    setError("");
    
    const { error: resendError } = await emailOtp.sendVerificationOtp({
      email,
      type: "email-verification"
    });

    if (resendError) {
      setError(resendError.message || "Failed to resend code");
      setLoading(false);
      return;
    }
    
    setResendCooldown(60);
    setCountdown(300);
    setLoading(false);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8 bg-white p-8 rounded-xl shadow-sm border border-gray-100">
        <div className="mb-4">
          <button 
            onClick={() => router.push(callbackUrl)}
            className="flex items-center text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back
          </button>
        </div>
        <div>
          <h2 className="mt-2 text-center text-3xl font-bold tracking-tight text-gray-900">
            Verify your email
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            We need to verify your email address. 
            {resendCooldown === 0 && " Click Resend below to receive a code."}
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
                {countdown > 0 && resendCooldown > 0 ? (
                  <p>Code expires in <span className="font-medium text-gray-900">{formatTime(countdown)}</span></p>
                ) : resendCooldown > 0 ? (
                  <p className="text-red-500">Code expired</p>
                ) : null}
                
                <p>
                  Didn't receive it?{" "}
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={resendCooldown > 0 || loading}
                    className="font-semibold text-teal-600 hover:text-teal-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Send code"}
                  </button>
                </p>
              </div>
            </div>
          </div>
          <div>
            <button
              type="submit"
              disabled={loading || otpParts.join("").length < 6}
              className="flex w-full justify-center rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 disabled:opacity-50 transition-colors"
            >
              {loading ? "Verifying..." : "Verify email"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <VerifyEmailForm />
    </Suspense>
  );
}

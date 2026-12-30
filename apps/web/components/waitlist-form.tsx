"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { waitlistSchema, type WaitlistInput } from "@/features/conversion/schemas";
import { joinWaitlist } from "@/features/conversion/actions";
import { captureConsentEvent } from "@/lib/analytics-consent";
import { toast } from "sonner";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface WaitlistFormProps {
  heading?: string;
}

export function WaitlistForm({ heading = "Join the Waitlist" }: WaitlistFormProps) {
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<WaitlistInput>({
    resolver: zodResolver(waitlistSchema),
    defaultValues: {
      name: "",
      email: "",
      role: "OTHER",
    },
  });

  const onSubmit = async (data: WaitlistInput) => {
    setError(null);
    setSuccess(false);

    const result = await joinWaitlist(data);

    if (result.ok) {
      setSuccess(true);
      reset();

      // PostHog analytics tracking (approved event name, no youth role data)
      captureConsentEvent("waitlist_joined");

      toast.success("You're on the list! 🎉", {
        description: "We've sent a confirmation email to your inbox.",
      });
    } else {
      setError(result.error.message || "Something went wrong.");
      toast.error("Waitlist Error", {
        description: result.error.message || "Something went wrong.",
      });
    }
  };

  if (success) {
    return (
      <div className="bg-emerald-50 text-emerald-900 p-6 rounded-2xl border border-emerald-200 text-center max-w-lg w-full">
        <h3 className="text-xl font-bold mb-2">You&apos;re on the list!</h3>
        <p className="text-sm">
          Thank you for joining the waitlist. We&apos;ve sent a confirmation email to your inbox, and we&apos;ll notify you when new programs go live.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="w-full max-w-lg bg-surface p-8 rounded-[30px] border border-line shadow-sm"
    >
      <h3 className="text-2xl font-bold text-ink mb-6">{heading}</h3>

      <div className="space-y-4 mb-6">
        <div>
          <Label htmlFor="waitlist-name" className="mb-1.5 block">
            Full Name
          </Label>
          <Input
            id="waitlist-name"
            type="text"
            placeholder="Your name"
            {...register("name")}
            disabled={isSubmitting}
            aria-invalid={!!errors.name}
          />
          {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
        </div>

        <div>
          <Label htmlFor="waitlist-email" className="mb-1.5 block">
            Email Address
          </Label>
          <Input
            id="waitlist-email"
            type="email"
            placeholder="you@example.com"
            {...register("email")}
            disabled={isSubmitting}
            aria-invalid={!!errors.email}
          />
          {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
        </div>
      </div>

      {error && (
        <div className="mb-4 bg-red-50 text-red-600 p-3 rounded-lg border border-red-100 text-sm">
          {error}
        </div>
      )}

      <Button
        type="submit"
        loading={isSubmitting}
        loadingLabel="Submitting your waitlist request"
        className="w-full font-bold py-3.5 rounded-xl h-auto"
      >
        Join the Waitlist
      </Button>

      <p className="mt-3 text-xs text-muted-text leading-relaxed">
        We&apos;ll email you launch updates when new programs and features open. Unsubscribe anytime.{" "}
        <Link href="/privacy" className="underline hover:text-ink">
          Privacy Policy
        </Link>
      </p>
    </form>
  );
}

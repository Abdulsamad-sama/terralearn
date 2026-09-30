"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { waitlistSchema, WaitlistInput } from "@/lib/validations/conversion";
import { joinWaitlist } from "@/actions/conversion";
import { Loader2 } from "lucide-react";
import posthog from "posthog-js";
import { toast } from "sonner";

export function WaitlistForm() {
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
      role: "STUDENT",
    },
  });

  const onSubmit = async (data: WaitlistInput) => {
    setError(null);
    setSuccess(false);

    const result = await joinWaitlist(data);

    if (result.success) {
      setSuccess(true);
      reset();

      // Analytics tracking
      posthog.capture("waitlist_joined", { role: data.role });
      
      toast.success("You're on the list! 🎉", {
        description: "We've sent a confirmation email to your inbox.",
      });
    } else {
      setError(result.error || "Something went wrong.");
      toast.error("Waitlist Error", {
        description: result.error || "Something went wrong.",
      });
    }
  };

  if (success) {
    return (
      <div className="bg-green-50 text-green-800 p-6 rounded-2xl border border-green-200 text-center">
        <h3 className="text-xl font-bold mb-2">You&apos;re on the list!</h3>
        <p>Thank you for joining the waitlist. We&apos;ve sent a confirmation email to your inbox, and we&apos;ll notify you as soon as enrollment opens for your role.</p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="w-full max-w-lg bg-surface p-8 rounded-[30px] border border-line shadow-sm"
    >
      <h3 className="text-2xl font-bold text-ink mb-6">Join the Waitlist</h3>

      <div className="space-y-4 mb-6">
        <div>
          <label htmlFor="waitlist-name" className="block text-sm font-semibold text-ink mb-1">
            Full Name
          </label>
          <input
            id="waitlist-name"
            type="text"
            className="w-full px-4 py-3 rounded-xl border border-line bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
            {...register("name")}
            disabled={isSubmitting}
            aria-invalid={!!errors.name}
          />
          {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
        </div>

        <div>
          <label htmlFor="waitlist-email" className="block text-sm font-semibold text-ink mb-1">
            Email Address
          </label>
          <input
            id="waitlist-email"
            type="email"
            className="w-full px-4 py-3 rounded-xl border border-line bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
            {...register("email")}
            disabled={isSubmitting}
            aria-invalid={!!errors.email}
          />
          {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
        </div>

        <div>
          <label htmlFor="waitlist-role" className="block text-sm font-semibold text-ink mb-1">
            I am a...
          </label>
          <select
            id="waitlist-role"
            className="w-full px-4 py-3 rounded-xl border border-line bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
            {...register("role")}
            disabled={isSubmitting}
          >
            <option value="STUDENT">Student</option>
            <option value="PARENT">Parent / Guardian</option>
            <option value="EDUCATOR">Educator / Teacher</option>
            <option value="OTHER">Other</option>
          </select>
          {errors.role && <p className="text-red-500 text-sm mt-1">{errors.role.message}</p>}
        </div>
      </div>

      {error && (
        <div className="mb-4 bg-red-50 text-red-600 p-3 rounded-lg border border-red-100 text-sm">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-primary text-white font-bold px-6 py-4 rounded-xl hover:bg-primary/90 transition-colors disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center"
      >
        {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
        {isSubmitting ? "Submitting..." : "Join the Waitlist"}
      </button>
    </form>
  );
}

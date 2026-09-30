"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { newsletterSchema, NewsletterInput } from "@/lib/validations/conversion";
import { subscribeToNewsletter } from "@/actions/conversion";
import { Loader2 } from "lucide-react";
import { usePostHog } from "posthog-js/react";
import { toast } from "sonner";

interface NewsletterFormProps {
  source?: string;
}

export function NewsletterForm({ source = "footer" }: NewsletterFormProps) {
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const posthog = usePostHog();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NewsletterInput>({
    resolver: zodResolver(newsletterSchema),
    defaultValues: {
      source,
    },
  });

  const onSubmit = async (data: NewsletterInput) => {
    setError(null);
    setSuccess(false);

    try {
      const result = await subscribeToNewsletter(data);

      if (result.success) {
        setSuccess(true);
        reset();
        posthog?.capture("newsletter_subscribed", { source });
        toast.success("Thanks for subscribing!", {
          description: "We've sent a welcome email to your inbox.",
        });
      } else {
        setError(result.error || "Something went wrong.");
        toast.error("Subscription Error", {
          description: result.error || "Something went wrong.",
        });
      }
    } catch (err) {
      console.error(err);
      setError("Failed to subscribe. Please try again.");
      toast.error("Failed to subscribe. Please try again.");
    }
  };

  if (success) {
    return (
      <div className="bg-green-50 text-green-800 p-4 rounded-lg border border-green-200">
        <p className="font-semibold">Thanks for subscribing!</p>
        <p className="text-sm mt-1">We&apos;ve sent a welcome email to your inbox.</p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="w-full max-w-md"
    >
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="flex-1">
          <label htmlFor="newsletter-email" className="sr-only">
            Email address
          </label>
          <input
            id="newsletter-email"
            type="email"
            placeholder="Enter your email"
            className="w-full px-4 py-3 rounded-xl border border-line bg-surface focus:outline-none focus:ring-2 focus:ring-primary/50 transition-shadow"
            {...register("email")}
            disabled={isSubmitting}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "newsletter-error" : undefined}
          />
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-primary text-white font-bold px-6 py-3 rounded-xl hover:bg-primary/90 transition-colors disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center min-w-30"
        >
          {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Subscribe"}
        </button>
      </div>

      {errors.email && (
        <p id="newsletter-error" className="text-red-500 text-sm mt-2">
          {errors.email.message}
        </p>
      )}

      {error && (
        <p className="text-red-500 text-sm mt-2 bg-red-50 p-2 rounded-lg border border-red-100">
          {error}
        </p>
      )}
    </form>
  );
}

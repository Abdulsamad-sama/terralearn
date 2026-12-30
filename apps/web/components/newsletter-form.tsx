"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { newsletterSchema, type NewsletterInput } from "@/features/conversion/schemas";
import { subscribeToNewsletter } from "@/features/conversion/actions";
import { usePostHog } from "posthog-js/react";
import { toast } from "sonner";
import Link from "next/link";
import { cn } from "@/lib/cn";

export interface NewsletterFormProps {
  source?: string;
  buttonLabel?: string;
  className?: string;
}

export function NewsletterForm({
  source = "footer",
  buttonLabel,
  className,
}: NewsletterFormProps) {
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const posthog = usePostHog();

  const isFooter = source === "footer";
  const defaultLabel = isFooter ? "Join" : "Keep me posted";
  const finalButtonLabel = buttonLabel || defaultLabel;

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

      if (result.ok) {
        setSuccess(true);
        reset();
        posthog?.capture("newsletter_subscribed", { source });
        toast.success("Thanks for subscribing!", {
          description: "We've sent a welcome email to your inbox.",
        });
      } else {
        setError(result.error.message || "Something went wrong.");
        toast.error("Subscription Error", {
          description: result.error.message || "Something went wrong.",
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
      <div className={cn("py-2", className)}>
        <p
          className={cn(
            "font-serif text-subtitle",
            isFooter ? "text-paper" : "text-green"
          )}
        >
          {isFooter
            ? "You’re on the list. Talk soon."
            : "Thanks for being here. We’ll be in touch."}
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className={cn("w-full max-w-[390px]", className)}
      noValidate
    >
      <label htmlFor={`newsletter-email-${source}`} className="sr-only">
        Your email address
      </label>
      <div
        className={cn(
          "flex items-center border-b transition-colors",
          isFooter
            ? "border-[#829080] focus-within:border-lime"
            : "border-[#829080] focus-within:border-green"
        )}
      >
        <input
          id={`newsletter-email-${source}`}
          type="email"
          placeholder={isFooter ? "Your email address" : "you@example.com"}
          {...register("email")}
          disabled={isSubmitting}
          aria-invalid={!!errors.email}
          className={cn(
            "min-w-0 flex-1 bg-transparent py-[13px] px-1 text-xs outline-none transition-colors",
            isFooter
              ? "text-paper placeholder:text-[#aab9aa] focus:ring-0"
              : "text-ink placeholder:text-muted-text focus:ring-0 text-[13px]"
          )}
        />
        <button
          type="submit"
          disabled={isSubmitting}
          className={cn(
            "flex items-center gap-1.5 whitespace-nowrap bg-transparent py-2 px-1 text-nav font-bold transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-1",
            isFooter
              ? "text-paper hover:text-lime focus-visible:ring-lime"
              : "text-green hover:text-rust focus-visible:ring-green"
          )}
        >
          <span>{finalButtonLabel}</span>
          <span
            aria-hidden="true"
            className={cn(
              "font-bold",
              isFooter ? "text-lime" : "text-rust"
            )}
          >
            →
          </span>
        </button>
      </div>

      {errors.email?.message && (
        <p className="mt-1 text-xs text-rust font-medium">
          {errors.email.message}
        </p>
      )}

      {error && (
        <p className="mt-1 text-xs text-rust font-medium">
          {error}
        </p>
      )}

      <small
        className={cn(
          "mt-3 block text-[11px] leading-relaxed",
          isFooter ? "text-[#aab9aa]" : "text-[#60756e]",
        )}
      >
        We&apos;ll send you newsletter stories and occasional TerraLearn announcements. Unsubscribe anytime.{" "}
        <Link href="/privacy" className="underline hover:opacity-80">
          Privacy Policy
        </Link>
      </small>
    </form>
  );
}

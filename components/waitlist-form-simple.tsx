"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { simpleWaitlistSchema, SimpleWaitlistInput } from "@/lib/validations/conversion";
import { joinWaitlistSimple } from "@/actions/conversion";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

export function WaitlistFormSimple() {
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SimpleWaitlistInput>({
    resolver: zodResolver(simpleWaitlistSchema),
  });

  const onSubmit = async (data: SimpleWaitlistInput) => {
    setError(null);
    try {
      const result = await joinWaitlistSimple(data);
      if (result.success) {
        setSuccess(true);
        reset();
        toast.success("You're on the list! 🎉", {
          description: "We'll notify you as soon as enrollment opens.",
        });
      } else {
        setError(result.error || "Something went wrong.");
        toast.error("Waitlist Error", {
          description: result.error || "Something went wrong.",
        });
      }
    } catch (err) {
      console.error(err);
      setError("Failed to submit.");
      toast.error("Failed to submit.");
    }
  };

  if (success) {
    return (
      <div className="bg-white/10 border border-white/20 text-white p-4 rounded-2xl max-w-md">
        <p className="font-bold">You&apos;re on the list! 🎉</p>
        <p className="text-sm opacity-80 mt-1">We&apos;ll notify you as soon as enrollment opens.</p>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleSubmit(onSubmit)(e).catch(console.error);
      }}
      className="w-full max-w-md"
      noValidate
    >
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="flex-1">
          <label htmlFor="simple-waitlist-email" className="sr-only">
            Email address
          </label>
          <input
            id="simple-waitlist-email"
            type="email"
            placeholder="Your email address"
            {...register("email")}
            disabled={isSubmitting}
            aria-invalid={!!errors.email}
            className="w-full p-[15px_16px] border border-[#cbd9d0] rounded-[13px] text-ink bg-white outline-none focus:ring-2 focus:ring-accent/60 transition-shadow disabled:opacity-60"
          />
          {errors.email && (
            <p className="text-red-300 text-sm mt-1">{errors.email.message}</p>
          )}
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center px-5 py-3.5 rounded-full font-extrabold bg-accent text-ink hover:bg-accent/90 transition-colors disabled:opacity-70 disabled:cursor-not-allowed shrink-0"
        >
          {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Join the waitlist"}
        </button>
      </div>
      {error && (
        <p className="text-red-300 text-sm mt-2">{error}</p>
      )}
    </form>
  );
}

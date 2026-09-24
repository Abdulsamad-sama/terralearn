"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { inquirySchema, InquiryInput } from "@/lib/validations/conversion";
import { submitInquiry } from "@/actions/conversion";
import { Loader2 } from "lucide-react";
import posthog from "posthog-js";

export function InquiryForm() {
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<InquiryInput>({
    resolver: zodResolver(inquirySchema),
  });

  const onSubmit = async (data: InquiryInput) => {
    setError(null);
    setSuccess(false);

    const result = await submitInquiry(data);

    if (result.success) {
      setSuccess(true);
      reset();
      
      // Analytics tracking
      posthog.capture("inquiry_submitted", { organization: data.organization });
    } else {
      setError(result.error || "Something went wrong.");
    }
  };

  if (success) {
    return (
      <div className="bg-green-50 text-green-800 p-6 rounded-2xl border border-green-200 text-center">
        <h3 className="text-xl font-bold mb-2">Inquiry Received</h3>
        <p>Thank you for reaching out! A member of the TerraLearn team will get back to you shortly.</p>
      </div>
    );
  }

  return (
    <form 
      onSubmit={(e) => {
        e.preventDefault();
        handleSubmit(onSubmit)(e);
      }} 
      className="w-full bg-surface p-6 md:p-8 rounded-[30px] border border-line shadow-sm"
    >
      <h3 className="text-2xl font-bold text-ink mb-6">Partner Inquiry</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label htmlFor="inquiry-name" className="block text-sm font-semibold text-ink mb-1">
            Full Name
          </label>
          <input
            id="inquiry-name"
            type="text"
            className="w-full px-4 py-3 rounded-xl border border-line bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
            {...register("name")}
            disabled={isSubmitting}
            aria-invalid={!!errors.name}
          />
          {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
        </div>

        <div>
          <label htmlFor="inquiry-email" className="block text-sm font-semibold text-ink mb-1">
            Work Email
          </label>
          <input
            id="inquiry-email"
            type="email"
            className="w-full px-4 py-3 rounded-xl border border-line bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
            {...register("email")}
            disabled={isSubmitting}
            aria-invalid={!!errors.email}
          />
          {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
        </div>
      </div>

      <div className="mb-4">
        <label htmlFor="inquiry-organization" className="block text-sm font-semibold text-ink mb-1">
          Organization / School Name
        </label>
        <input
          id="inquiry-organization"
          type="text"
          className="w-full px-4 py-3 rounded-xl border border-line bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
          {...register("organization")}
          disabled={isSubmitting}
          aria-invalid={!!errors.organization}
        />
        {errors.organization && <p className="text-red-500 text-sm mt-1">{errors.organization.message}</p>}
      </div>

      <div className="mb-6">
        <label htmlFor="inquiry-message" className="block text-sm font-semibold text-ink mb-1">
          How can we collaborate?
        </label>
        <textarea
          id="inquiry-message"
          rows={5}
          className="w-full px-4 py-3 rounded-xl border border-line bg-background focus:outline-none focus:ring-2 focus:ring-primary/50 resize-y"
          {...register("message")}
          disabled={isSubmitting}
          aria-invalid={!!errors.message}
        ></textarea>
        {errors.message && <p className="text-red-500 text-sm mt-1">{errors.message.message}</p>}
      </div>

      {error && (
        <div className="mb-4 bg-red-50 text-red-600 p-3 rounded-lg border border-red-100 text-sm">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="bg-primary text-white font-bold px-6 py-4 rounded-xl hover:bg-primary/90 transition-colors disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center w-full md:w-auto"
      >
        {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
        {isSubmitting ? "Sending..." : "Submit Inquiry"}
      </button>
    </form>
  );
}

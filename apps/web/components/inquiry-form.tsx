"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { inquirySchema, type InquiryInput } from "@/features/conversion/schemas";
import { submitInquiry } from "@/features/conversion/actions";
import posthog from "posthog-js";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export interface InquiryFormProps {
  heading?: string;
  description?: string;
  buttonLabel?: string;
  successMessage?: string;
}

export function InquiryForm({
  heading = "Partner Inquiry",
  description,
  buttonLabel = "Submit Inquiry",
  successMessage = "Thank you for reaching out! A member of the TerraLearn team will get back to you shortly.",
}: InquiryFormProps) {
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

    if (result.ok) {
      setSuccess(true);
      reset();

      // Analytics tracking
      posthog.capture("inquiry_submitted", { organization: data.organization });
    } else {
      setError(result.error.message || "Something went wrong.");
    }
  };

  if (success) {
    return (
      <div className="bg-green-50 text-green-800 p-6 rounded-2xl border border-green-200 text-center">
        <h3 className="text-xl font-bold mb-2">Inquiry Received</h3>
        <p>{successMessage}</p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="w-full bg-surface p-6 md:p-8 rounded-[30px] border border-line shadow-sm"
    >
      <h3 className="text-2xl font-bold text-ink mb-6">{heading}</h3>
      {description && <p className="mb-6 text-muted">{description}</p>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <Label htmlFor="inquiry-name" className="mb-1 block">
            Full Name
          </Label>
          <Input
            id="inquiry-name"
            type="text"
            {...register("name")}
            disabled={isSubmitting}
            aria-invalid={!!errors.name}
            error={errors.name?.message}
          />
        </div>

        <div>
          <Label htmlFor="inquiry-email" className="mb-1 block">
            Work Email
          </Label>
          <Input
            id="inquiry-email"
            type="email"
            {...register("email")}
            disabled={isSubmitting}
            aria-invalid={!!errors.email}
            error={errors.email?.message}
          />
        </div>
      </div>

      <div className="mb-4">
        <Label htmlFor="inquiry-organization" className="mb-1 block">
          Organization / School Name
        </Label>
        <Input
          id="inquiry-organization"
          type="text"
          {...register("organization")}
          disabled={isSubmitting}
          aria-invalid={!!errors.organization}
          error={errors.organization?.message}
        />
      </div>

      <div className="mb-6">
        <Label htmlFor="inquiry-message" className="mb-1 block">
          How can we collaborate?
        </Label>
        <Textarea
          id="inquiry-message"
          rows={5}
          {...register("message")}
          disabled={isSubmitting}
          aria-invalid={!!errors.message}
        />
        {errors.message && <p className="text-sm text-destructive" role="alert">{errors.message.message}</p>}
      </div>

      {error && (
        <div className="mb-4 bg-red-50 text-red-600 p-3 rounded-lg border border-red-100 text-sm">
          {error}
        </div>
      )}

      <p className="mb-3 text-xs text-muted-text">
        We use these details to reply to your inquiry.{" "}
        <Link href="/privacy" className="underline">Privacy Policy</Link>
      </p>

      <Button
        type="submit"
        loading={isSubmitting}
        loadingLabel="Sending your inquiry"
        className="w-full md:w-auto"
      >
        {buttonLabel}
      </Button>
    </form>
  );
}

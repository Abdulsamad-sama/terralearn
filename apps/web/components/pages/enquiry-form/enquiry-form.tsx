"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { CircleCheck } from "lucide-react";
import { cn } from "@/lib/cn";
import { tactileButton } from "@/components/pages/site-wide/button-styles";
import {
  checkEnquiry,
  FAMILY,
  type Choice,
  type EnquiryErrors,
  type EnquiryFormContent,
  type EnquiryResult,
  type EnquiryValues,
} from "@/components/pages/enquiry-form/enquiry-form-content";

const FIELD =
  "min-h-13 w-full rounded-xl border-2 border-tl-stone-dark bg-white px-4 text-lg font-semibold text-tl-ink placeholder:font-medium placeholder:text-tl-ink-3 focus:border-tl-blue focus:ring-4 focus:ring-tl-blue/25 focus:outline-none aria-invalid:border-tl-rust";

const EMPTY: EnquiryValues = {
  who: "", name: "", email: "", organisation: "", phone: "", interests: [], learners: "", time: "", message: "",
};

function Label({ children, optional }: { children: ReactNode; optional?: boolean }) {
  return (
    <span className="mb-2 block font-extrabold text-tl-ink">
      {children}
      {optional ? <span className="ml-1.5 font-semibold text-tl-ink-2">(optional)</span> : null}
    </span>
  );
}

function ErrorText({ id, children }: { id: string; children?: string }) {
  return children ? (
    <span id={id} className="mt-2 block text-sm font-bold text-tl-rust">
      {children}
    </span>
  ) : null;
}

/** Rounded choices. Nothing is chosen for the visitor. */
function Choices({
  id, type, label, note, options, selected, error, onPick,
}: {
  id: string;
  type: "radio" | "checkbox";
  label: string;
  note?: string;
  options: Choice[];
  selected: string[];
  error?: string;
  onPick: (value: string) => void;
}) {
  return (
    <fieldset aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="mb-3 font-extrabold text-tl-ink">
        {label}
        {note ? <span className="ml-1.5 font-semibold text-tl-ink-2">{note}</span> : null}
      </legend>
      <div className="flex flex-wrap gap-2.5">
        {options.map((option, index) => (
          <label key={option.value} className="cursor-pointer">
            <input
              id={`${id}-${index}`}
              type={type}
              name={id}
              value={option.value}
              checked={selected.includes(option.value)}
              onChange={() => onPick(option.value)}
              className="peer sr-only"
            />
            <span className="inline-flex min-h-12 items-center rounded-full border-2 border-tl-stone-dark bg-white px-5 font-extrabold text-tl-ink transition-colors peer-checked:border-tl-blue peer-checked:bg-tl-blue peer-checked:text-white peer-focus-visible:ring-4 peer-focus-visible:ring-tl-blue/40 hover:border-tl-blue">
              {option.label}
            </span>
          </label>
        ))}
      </div>
      <ErrorText id={`${id}-error`}>{error}</ErrorText>
    </fieldset>
  );
}

/** BOOK A DEMO and PARTNER WITH US › the form. */
export function EnquiryForm({
  form,
  submit,
}: {
  form: EnquiryFormContent;
  submit: (values: EnquiryValues) => Promise<EnquiryResult>;
}) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [problem, setProblem] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const id = (name: string) => `${form.kind}-${name}`;

  function set<K extends keyof EnquiryValues>(key: K, value: EnquiryValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  async function send(event: FormEvent) {
    event.preventDefault();
    const found = checkEnquiry(form, values);
    setErrors(found);
    const first = (["who", "name", "email", "organisation", "message"] as const).find((key) => found[key]);
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`#${id(first === "who" ? "who-0" : first)}`)?.focus();
      return;
    }
    setProblem("");
    setStatus("sending");
    const result = await submit(values).catch((): EnquiryResult => ({
      ok: false,
      message: "We couldn't send that. Please check your connection and try again.",
    }));
    if (result.ok) return setStatus("sent");
    setProblem(result.message);
    setStatus("idle");
  }

  /** What every text box needs: its id, value, error state and change handler. */
  const field = (name: "name" | "email" | "organisation" | "phone" | "learners" | "time" | "message") => ({
    id: id(name),
    name,
    value: values[name],
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${id(name)}-error` : undefined,
    onChange: (event: { target: { value: string } }) => set(name, event.target.value),
  });

  if (status === "sent") {
    return (
      <div role="status" className="py-10 text-center">
        <CircleCheck aria-hidden="true" className="mx-auto size-16 text-tl-sea" strokeWidth={2.25} />
        <h2 className="mt-5 text-tl-section text-tl-ink">{form.successHeading}</h2>
        <p className="mx-auto mt-4 max-w-md text-tl-body text-tl-ink-2">{form.successMessage}</p>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={send} noValidate className="space-y-7 text-left">
      <Choices id={id("who")} type="radio" label={form.whoLabel} options={form.who} selected={[values.who]} error={errors.who} onPick={(value) => set("who", value)} />

      <div className="grid gap-x-5 gap-y-7 sm:grid-cols-2">
        <label className="block">
          <Label>Your name</Label>
          <input {...field("name")} type="text" autoComplete="name" maxLength={160} className={FIELD} />
          <ErrorText id={`${id("name")}-error`}>{errors.name}</ErrorText>
        </label>
        <label className="block">
          <Label>Email</Label>
          <input {...field("email")} type="email" autoComplete="email" maxLength={254} placeholder="you@example.com" className={FIELD} />
          <ErrorText id={`${id("email")}-error`}>{errors.email}</ErrorText>
        </label>
        {values.who !== FAMILY ? (
          <label className="block">
            <Label>{form.organisationLabel}</Label>
            <input {...field("organisation")} type="text" autoComplete="organization" maxLength={200} className={FIELD} />
            <ErrorText id={`${id("organisation")}-error`}>{errors.organisation}</ErrorText>
          </label>
        ) : null}
        <label className="block">
          <Label optional>Phone or WhatsApp</Label>
          <input {...field("phone")} type="tel" autoComplete="tel" maxLength={40} className={FIELD} />
        </label>
        {form.learners.length > 0 ? (
          <label className="block">
            <Label optional>{form.learnersLabel}</Label>
            <select {...field("learners")} className={FIELD}>
              <option value="">Choose one</option>
              {form.learners.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </label>
        ) : null}
        {form.timeLabel ? (
          <label className={cn("block", values.who === FAMILY && "sm:col-span-2")}>
            <Label optional>{form.timeLabel}</Label>
            <input {...field("time")} type="text" maxLength={160} placeholder={form.timePlaceholder} className={FIELD} />
          </label>
        ) : null}
      </div>

      {form.interests.length > 0 ? (
        <Choices
          id={id("interests")}
          type="checkbox"
          label={form.interestsLabel}
          note="(choose any)"
          options={form.interests}
          selected={values.interests}
          onPick={(value) =>
            set("interests", values.interests.includes(value) ? values.interests.filter((item) => item !== value) : [...values.interests, value])
          }
        />
      ) : null}

      <label className="block">
        <Label optional={!form.messageRequired}>{form.messageLabel}</Label>
        <textarea {...field("message")} rows={4} maxLength={5000} placeholder={form.messagePlaceholder} className={cn(FIELD, "py-3")} />
        <ErrorText id={`${id("message")}-error`}>{errors.message}</ErrorText>
      </label>

      {problem ? <p role="alert" className="font-bold text-tl-rust">{problem}</p> : null}

      <div className="text-center">
        <button type="submit" disabled={status === "sending"} className={cn(tactileButton({ tone: "primary" }), "w-full sm:w-auto sm:min-w-64")}>
          {status === "sending" ? "Sending…" : form.buttonLabel}
        </button>
        <p className="mt-5 text-sm text-tl-ink-2">
          We use these details to reply to you.{" "}
          <Link href="/privacy" className="underline underline-offset-2 hover:text-tl-ink">Privacy Policy</Link>
        </p>
      </div>
    </form>
  );
}

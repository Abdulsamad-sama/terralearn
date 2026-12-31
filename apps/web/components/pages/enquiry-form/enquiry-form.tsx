"use client";

import Link from "next/link";
import { useRef, useState, type ComponentProps, type FormEvent, type ReactNode } from "react";
import { CircleCheck } from "lucide-react";
import { cn } from "@/lib/cn";
import { tactileButton } from "@/components/pages/site-wide/button-styles";
import {
  checkEnquiry,
  nameBoxFor,
  whatsAppUrl,
  type EnquiryErrors,
  type EnquiryFormContent,
  type EnquiryResult,
  type EnquiryValues,
  type NameBox,
  type WhatsAppContent,
} from "@/components/pages/enquiry-form/enquiry-form-content";

const FIELD =
  "min-h-12 w-full rounded-xl border-2 border-tl-blue bg-white px-4 text-base font-semibold text-tl-ink placeholder:font-medium placeholder:text-tl-ink-3 focus:border-tl-blue focus:ring-4 focus:ring-tl-blue/25 focus:outline-none aria-invalid:border-tl-rust";

const EMPTY: EnquiryValues = {
  who: "", name: "", email: "", organisation: "", learners: "", interests: [], message: "",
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
    <span id={id} className="mt-1.5 block text-sm font-bold text-tl-rust">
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
  options: string[];
  selected: string[];
  error?: string;
  onPick: (value: string) => void;
}) {
  return (
    <fieldset aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="mx-auto mb-3 text-center font-extrabold text-tl-ink">
        {label}
        {note ? <span className="ml-1.5 font-semibold text-tl-ink-2">{note}</span> : null}
      </legend>
      <div className="flex flex-wrap justify-center gap-2">
        {options.map((option, index) => (
          <label key={option} className="cursor-pointer">
            <input
              id={`${id}-${index}`}
              type={type}
              name={id}
              value={option}
              checked={selected.includes(option)}
              onChange={() => onPick(option)}
              className="peer sr-only"
            />
            <span className="inline-flex min-h-12 items-center rounded-full border-2 border-tl-blue bg-white px-5 font-extrabold text-tl-ink transition-colors peer-checked:border-tl-blue peer-checked:bg-tl-blue peer-checked:text-white peer-focus-visible:ring-4 peer-focus-visible:ring-tl-blue/40 hover:bg-tl-blue-tint">
              {option}
            </span>
          </label>
        ))}
      </div>
      <ErrorText id={`${id}-error`}>{error}</ErrorText>
    </fieldset>
  );
}

/** The message box fills what is left of its row of three. */
function messageSpan(form: EnquiryFormContent, nameBox: NameBox): string {
  const hasList = form.kind === "demo" ? form.learners.length > 0 : form.who.length > 0;
  const boxesBefore = 2 + (nameBox === "hidden" ? 0 : 1) + (hasList ? 1 : 0);
  return boxesBefore % 3 === 1 ? "md:col-span-2" : boxesBefore % 3 === 2 ? "" : "md:col-span-3";
}

type BoxProps = Pick<ComponentProps<"select">, "id" | "name" | "value" | "onChange" | "aria-invalid" | "aria-describedby">;

/** A drop-down list. "Choose one" is a hint, not one of the choices. */
function PickOne({ label, optional, options, box, error }: { label: string; optional?: boolean; options: string[]; box: BoxProps; error?: string }) {
  return (
    <label className="block">
      <Label optional={optional}>{label}</Label>
      <select {...box} className={FIELD}>
        <option value="" disabled hidden>Choose one</option>
        {options.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
      <ErrorText id={`${box.id}-error`}>{error}</ErrorText>
    </label>
  );
}

/** BOOK A DEMO and PARTNER WITH US › the form. */
export function EnquiryForm({
  form,
  whatsApp,
  submit,
}: {
  form: EnquiryFormContent;
  whatsApp: WhatsAppContent;
  submit: (values: EnquiryValues) => Promise<EnquiryResult>;
}) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [problem, setProblem] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const who = form.who.map((choice) => choice.label);
  const nameBox = nameBoxFor(form, values);
  const id = (name: string) => `${form.kind}-${name}`;

  function set<K extends keyof EnquiryValues>(key: K, value: EnquiryValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    // The first question decides whether the organisation is needed, so its old errors go too.
    const alsoClear = key === "interests" ? { who: undefined, organisation: undefined } : key === "who" ? { organisation: undefined } : {};
    setErrors((current) => ({ ...current, ...alsoClear, [key]: undefined }));
  }

  async function send(event: FormEvent) {
    event.preventDefault();
    const found = checkEnquiry(form, values);
    setErrors(found);
    const first = (["who", "name", "email", "organisation", "message"] as const).find((key) => found[key]);
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`#${id(first === "who" && form.kind === "demo" ? "who-0" : first)}`)?.focus();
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
  const field = (name: "who" | "name" | "email" | "organisation" | "learners" | "message") => ({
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
      {form.kind === "demo" && who.length > 0 ? (
        <Choices id={id("who")} type="radio" label={form.whoLabel} options={who} selected={[values.who]} error={errors.who} onPick={(value) => set("who", value)} />
      ) : null}
      {form.kind === "partner" && form.interests.length > 0 ? (
        <Choices
          id={id("interests")}
          type="checkbox"
          label={form.interestsLabel}
          note="(choose any)"
          options={form.interests.map((choice) => choice.label)}
          selected={values.interests}
          onPick={(value) =>
            set("interests", values.interests.includes(value) ? values.interests.filter((item) => item !== value) : [...values.interests, value])
          }
        />
      ) : null}

      {/* Two rows of three on laptops: the last box takes the space that is left. */}
      <div className="grid gap-x-6 gap-y-7 md:grid-cols-3">
        <label className="block">
          <Label>{form.nameLabel}</Label>
          <input {...field("name")} type="text" autoComplete="name" maxLength={160} className={FIELD} />
          <ErrorText id={`${id("name")}-error`}>{errors.name}</ErrorText>
        </label>
        <label className="block">
          <Label>{form.emailLabel}</Label>
          <input {...field("email")} type="email" autoComplete="email" maxLength={254} placeholder="you@example.com" className={FIELD} />
          <ErrorText id={`${id("email")}-error`}>{errors.email}</ErrorText>
        </label>
        {nameBox !== "hidden" ? (
          <label className="block">
            <Label optional={nameBox === "optional"}>{form.organisationLabel}</Label>
            <input {...field("organisation")} type="text" autoComplete="organization" maxLength={200} className={FIELD} />
            <ErrorText id={`${id("organisation")}-error`}>{errors.organisation}</ErrorText>
          </label>
        ) : null}
        {form.kind === "demo" && form.learners.length > 0 ? (
          <PickOne label={form.learnersLabel} optional options={form.learners} box={field("learners")} />
        ) : null}
        {form.kind === "partner" && who.length > 0 ? (
          <PickOne label={form.whoLabel} optional={nameBox === "optional"} options={who} box={field("who")} error={errors.who} />
        ) : null}
        <label className={cn("block", messageSpan(form, nameBox))}>
          <Label optional={form.kind === "demo"}>{form.messageLabel}</Label>
          <textarea {...field("message")} rows={1} maxLength={5000} placeholder={form.messagePlaceholder} className={cn(FIELD, "block py-2.5")} />
          <ErrorText id={`${id("message")}-error`}>{errors.message}</ErrorText>
        </label>
      </div>

      {problem ? <p role="alert" className="font-bold text-tl-rust">{problem}</p> : null}

      <div className="flex flex-col justify-center gap-4 pt-2 sm:flex-row">
        <button type="submit" disabled={status === "sending"} className={cn(tactileButton({ tone: "primary" }), "sm:min-w-64")}>
          {status === "sending" ? "Sending…" : form.buttonLabel}
        </button>
        <WhatsAppButton whatsApp={whatsApp} />
      </div>
      <p className="text-center text-sm text-tl-ink-2">
        We use these details to reply to you.{" "}
        <Link href="/privacy" className="underline underline-offset-2 hover:text-tl-ink">Privacy Policy</Link>
      </p>
    </form>
  );
}

/** Opens a WhatsApp chat with the team. Hidden until a number is filled in. */
function WhatsAppButton({ whatsApp }: { whatsApp: WhatsAppContent }) {
  const url = whatsAppUrl(whatsApp);
  if (!url) return null;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className={cn(tactileButton({ tone: "secondary" }), "sm:min-w-64")}>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" className="size-5 shrink-0 text-tl-success-text">
        <path d="M3 21l1.7-5A9 9 0 1 1 8 19.3z" />
        <path d="M9 8.2c-.6 3.600 3.200 7.400 6.800 6.800l.4-1.700-2-1-1 .9c-1-.5-1.900-1.400-2.400-2.400l.9-1-1-2z" fill="currentColor" stroke="none" />
      </svg>
      {whatsApp.label}
    </a>
  );
}

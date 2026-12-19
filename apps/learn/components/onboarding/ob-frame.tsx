"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { Mascot } from "@/lib/brand";
import { CloseIcon } from "../icons";

/** One onboarding question: progress bar, a character with a speech bubble, the answer area and a bottom bar. */
export function ObFrame({
  step,
  total,
  mascot,
  title,
  text,
  children,
  error,
  skipLabel = "Skip",
  onSkip,
  nextLabel = "Continue",
  onNext,
  canGo = true,
  busy = false,
}: {
  step: number;
  total: number;
  mascot: Mascot;
  title: string;
  text?: string;
  children: ReactNode;
  error?: string;
  skipLabel?: string;
  onSkip?: () => void;
  nextLabel?: string;
  onNext: () => void;
  canGo?: boolean;
  busy?: boolean;
}) {
  const pct = Math.round((step / (total + 1)) * 100);
  return (
    <div className="ob">
      <div className="obtop">
        <Link className="x" href="/dashboard" aria-label="Finish later">
          <CloseIcon />
        </Link>
        <div className="bar" role="progressbar" aria-label="Setup progress" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <i style={{ width: `${pct}%` }} />
        </div>
        <span className="steps">{step} of {total}</span>
      </div>
      <main className="obmain">
        <div className="say">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/mascots/${mascot}.webp`} alt="" />
          <div className="bubble">
            <h1>{title}</h1>
            {text ? <p>{text}</p> : null}
          </div>
        </div>
        {error ? <p className="alert" role="alert">{error}</p> : null}
        {children}
      </main>
      <div className="obbot">
        <div>
          {onSkip ? (
            <button type="button" className="btn sec" onClick={onSkip} disabled={busy}>{skipLabel}</button>
          ) : <span />}
          <button type="button" className="btn pri" onClick={onNext} disabled={!canGo || busy}>
            {busy ? "Saving…" : nextLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Buttons that toggle on and off; `multi` allows more than one. */
export function ChoiceTiles({
  options,
  selected,
  onChange,
  multi = false,
  labelledBy,
  describe,
}: {
  options: readonly string[];
  selected: readonly string[];
  onChange: (next: string[]) => void;
  multi?: boolean;
  labelledBy?: string;
  describe?: (option: string) => ReactNode;
}) {
  return (
    <div className="tiles" role="group" aria-labelledby={labelledBy}>
      {options.map((o) => {
        const on = selected.includes(o);
        return (
          <button
            key={o}
            type="button"
            className="tile"
            aria-pressed={on}
            onClick={() => onChange(multi ? (on ? selected.filter((s) => s !== o) : [...selected, o]) : on ? [] : [o])}
          >
            {describe ? describe(o) : o}
          </button>
        );
      })}
    </div>
  );
}

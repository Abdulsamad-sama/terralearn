"use client";

import { useState } from "react";
import { NIGERIAN_STATES, ORG_GOALS, ORG_KINDS, ORG_REACH, SCHOOL_LEVELS, SCHOOL_SIZES } from "@terralearn/lms/options";
import {
  inviteTeachersAction,
  saveOrganisationDetailsAction,
  type TeacherInviteLink,
} from "@/lib/actions/onboarding";
import { ACCOUNT_TYPE_COPY } from "@/lib/brand";
import { DoneScreen } from "./done-screen";
import { ChoiceTiles, ObFrame } from "./ob-frame";
import { StatesPicker } from "./states-picker";
import { UploadLearners, type UploadKind } from "./upload-learners";

export type OrganisationStep = "about" | "size" | "goals" | "reach" | "upload" | "invite" | "done";

const STEPS: Record<UploadKind, OrganisationStep[]> = {
  school: ["about", "size", "upload", "invite"],
  org: ["about", "goals", "reach", "upload"],
};

const EMAIL_PATTERN = /[^\s,;<>"]+@[^\s,;<>"]+\.[^\s,;<>"]+/g;

/** Finds every email address in pasted text (one per line, commas, or a spreadsheet column). */
export function findEmails(text: string): string[] {
  return Array.from(new Set((text.match(EMAIL_PATTERN) ?? []).map((e) => e.toLowerCase())));
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button type="button" className="linkbtn" onClick={async () => {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    }}>
      {copied ? "Copied" : "Copy link"}
    </button>
  );
}

function InviteTeachers({ step, total, onDone }: { step: number; total: number; onDone: () => void }) {
  const [text, setText] = useState("");
  const [links, setLinks] = useState<TeacherInviteLink[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const emails = findEmails(text);

  async function send() {
    if (!emails.length) return onDone();
    setBusy(true);
    setError("");
    const result = await inviteTeachersAction({ emails });
    setBusy(false);
    if (!result.ok) return setError(result.message);
    setLinks(result.data);
  }

  if (links) {
    return (
      <ObFrame step={step} total={total} mascot="keny" title={`${links.length} invite${links.length > 1 ? "s" : ""} ready`}
        text="Send each teacher their link. It works once and lasts two weeks." onNext={onDone}>
        <ul className="invites">
          {links.map((l) => (
            <li key={l.code}>
              <span>{l.email}</span>
              <code>{l.joinUrl}</code>
              <CopyButton text={l.joinUrl} />
            </li>
          ))}
        </ul>
        <p className="small mt">We can’t email invites automatically yet, so copy each link into an email or message.</p>
      </ObFrame>
    );
  }

  return (
    <ObFrame step={step} total={total} mascot="keny" title="Invite your teachers" error={error} busy={busy}
      text="Paste all their emails at once. Each teacher gets their own link to join your school."
      nextLabel={emails.length ? `Invite ${emails.length} teacher${emails.length > 1 ? "s" : ""}` : "Continue"}
      onNext={send} skipLabel="Do this later" onSkip={onDone}>
      <div className="f">
        <div>
          <label className="l" htmlFor="emails">Teachers’ emails</label>
          <textarea id="emails" value={text} onChange={(e) => setText(e.target.value)} placeholder="One per line, or separated by commas" />
          <p className="hint" aria-live="polite">
            {emails.length ? `${emails.length} email${emails.length > 1 ? "s" : ""} found` : "You can also copy a column straight from a spreadsheet."}
          </p>
        </div>
      </div>
    </ObFrame>
  );
}

/** School and organisation setup: a few questions, the spreadsheet upload and (schools) teacher invites. */
export function OrganisationOnboarding({ kind, startAt }: { kind: UploadKind; startAt?: OrganisationStep }) {
  const steps = STEPS[kind];
  const [step, setStep] = useState<OrganisationStep>(startAt && steps.includes(startAt) ? startAt : steps[0] ?? "done");
  const [levels, setLevels] = useState<string[]>([]);
  const [size, setSize] = useState<string[]>([]);
  const [orgKind, setOrgKind] = useState<string[]>([]);
  const [states, setStates] = useState<string[]>([]);
  const [goals, setGoals] = useState<string[]>([]);
  const [reach, setReach] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const index = steps.indexOf(step);
  const next = () => setStep(steps[index + 1] ?? "done");

  async function save(details: Parameters<typeof saveOrganisationDetailsAction>[0]) {
    setBusy(true);
    setError("");
    const result = await saveOrganisationDetailsAction(details);
    setBusy(false);
    if (!result.ok) return setError(result.message);
    next();
  }

  const frame = { step: index + 1, total: steps.length, error, busy, onSkip: next };
  const pick = <T extends string>(list: readonly T[], value: string[]) => list.find((v) => v === value[0]) ?? null;

  switch (step) {
    case "about":
      if (kind === "school") {
        return (
          <ObFrame {...frame} mascot="nini" title="Tell us about your school" text="This helps us show the right lessons for your classes."
            canGo={levels.length > 0} onNext={() => save({ levels: SCHOOL_LEVELS.filter((l) => levels.includes(l)) })}>
            <span className="l" id="levels">What does your school teach?</span>
            <ChoiceTiles multi labelledBy="levels" options={SCHOOL_LEVELS} selected={levels} onChange={setLevels} />
          </ObFrame>
        );
      }
      return (
        <ObFrame {...frame} mascot="damy" title="Tell us about your organisation" canGo={orgKind.length > 0 && states.length > 0}
          onNext={() => save({ orgKind: pick(ORG_KINDS, orgKind), states: NIGERIAN_STATES.filter((s) => states.includes(s)) })}>
          <div className="f">
            <div>
              <span className="l" id="orgkind">What kind of organisation is it?</span>
              <ChoiceTiles labelledBy="orgkind" options={ORG_KINDS} selected={orgKind} onChange={setOrgKind} />
            </div>
            <StatesPicker selected={states} onChange={setStates} />
          </div>
        </ObFrame>
      );
    case "size":
      return (
        <ObFrame {...frame} mascot="keny" title="How many students does your school have?" canGo={size.length > 0}
          onNext={() => save({ sizeBand: pick(SCHOOL_SIZES, size) })}>
          <ChoiceTiles options={SCHOOL_SIZES} selected={size} onChange={setSize} />
        </ObFrame>
      );
    case "goals":
      return (
        <ObFrame {...frame} mascot="taiwo" title="What do you want your programme to achieve?" text="Pick all that apply."
          canGo={goals.length > 0} onNext={() => save({ goals: ORG_GOALS.filter((g) => goals.includes(g)) })}>
          <ChoiceTiles multi options={ORG_GOALS} selected={goals} onChange={setGoals} />
        </ObFrame>
      );
    case "reach":
      return (
        <ObFrame {...frame} mascot="keny" title="How many learners do you reach each year?" canGo={reach.length > 0}
          onNext={() => save({ reachBand: pick(ORG_REACH, reach) })}>
          <ChoiceTiles options={ORG_REACH} selected={reach} onChange={setReach} />
        </ObFrame>
      );
    case "upload":
      return <UploadLearners kind={kind} step={index + 1} total={steps.length} onFinish={next} />;
    case "invite":
      return <InviteTeachers step={index + 1} total={steps.length} onDone={next} />;
    default:
      return (
        <DoneScreen cast={ACCOUNT_TYPE_COPY[kind].cast}
          message={kind === "school" ? "Your school is set up. You can add more classes and teachers from your dashboard." : "Your organisation is set up. You can add more learners from your dashboard."} />
      );
  }
}

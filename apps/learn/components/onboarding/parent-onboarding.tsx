"use client";

import { useState } from "react";
import { CLASS_LEVELS, INTERESTS, MAX_CHILDREN_AT_SIGN_UP, type ClassLevel } from "@terralearn/lms/options";
import type { AddedChild } from "@terralearn/lms";
import { addChildrenAction, setInterestsAction } from "@/lib/actions/onboarding";
import { ACCOUNT_TYPE_COPY, SUBJECT_TILE } from "@/lib/brand";
import { PlusIcon } from "../icons";
import { CredentialCards } from "./credential-cards";
import { DoneScreen } from "./done-screen";
import { ChoiceTiles, ObFrame } from "./ob-frame";

type Step = "children" | "interests" | "log-in" | "done";
type ChildDraft = { name: string; classLevel: ClassLevel | "" };

const CLASS_GROUPS: { label: string; levels: readonly ClassLevel[] }[] = [
  { label: "Primary", levels: CLASS_LEVELS.filter((c) => c.startsWith("Primary")) },
  { label: "Junior secondary", levels: CLASS_LEVELS.filter((c) => c.startsWith("JSS")) },
];

function ChildFields({ child, index, onChange }: { child: ChildDraft; index: number; onChange: (c: ChildDraft) => void }) {
  return (
    <div className="kid">
      <div>
        <label className="l" htmlFor={`child-${index}`}>Child’s first name</label>
        <div className="in">
          <input id={`child-${index}`} value={child.name} placeholder="First name" autoComplete="off" maxLength={80}
            onChange={(e) => onChange({ ...child, name: e.target.value })} />
        </div>
      </div>
      <div>
        <span className="l">Class</span>
        {CLASS_GROUPS.map((g) => (
          <div key={g.label}>
            <p className="grp">{g.label}</p>
            <div className="ages" role="group" aria-label={`${g.label} class for child ${index + 1}`}>
              {g.levels.map((c) => (
                <button key={c} type="button" aria-pressed={child.classLevel === c} onClick={() => onChange({ ...child, classLevel: c })}>
                  {c}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Parent setup: who is learning, which subjects, and each child's log-in. */
export function ParentOnboarding({ startAt = "children" }: { startAt?: "children" | "interests" }) {
  const [step, setStep] = useState<Step>(startAt);
  const [drafts, setDrafts] = useState<ChildDraft[]>([{ name: "", classLevel: "" }]);
  const [added, setAdded] = useState<AddedChild[]>([]);
  const [interests, setInterests] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [consent, setConsent] = useState(false);

  const ready = drafts.filter((d) => d.name.trim() && d.classLevel);
  const firstName = (added[0]?.displayName ?? ready[0]?.name ?? "").trim() || "your child";

  async function saveChildren() {
    setBusy(true);
    setError("");
    const result = await addChildrenAction({
      children: ready.map((d) => ({ displayName: d.name.trim(), classLevel: d.classLevel || "Primary 1" })),
      guardianConsent: true,
    });
    setBusy(false);
    if (!result.ok) return setError(result.message);
    setAdded(result.data);
    setStep("interests");
  }

  async function saveInterests() {
    setBusy(true);
    setError("");
    const result = await setInterestsAction({ interests });
    setBusy(false);
    if (!result.ok) return setError(result.message);
    setStep(added.length ? "log-in" : "done");
  }

  if (step === "done") {
    return <DoneScreen cast={ACCOUNT_TYPE_COPY.parent.cast} message={`${added.length ? firstName + "’s" : "Your"} learning space is ready.`} />;
  }

  if (step === "children") {
    return (
      <ObFrame step={1} total={3} mascot="damy" title="Who will be learning?" error={error} busy={busy}
        text="Add each child and their class. We’ll match lessons to what they learn at school."
        canGo={consent && ready.length > 0} onNext={saveChildren}>
        <div className="kids">
          {drafts.map((d, i) => (
            <ChildFields key={i} child={d} index={i} onChange={(c) => setDrafts(drafts.map((x, j) => (j === i ? c : x)))} />
          ))}
        </div>
        <label className="small"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /> I am the parent or legal guardian of each child I add, and I agree to TerraLearn holding their details. <a href="https://terralearn.org/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a></label>
        {drafts.length < MAX_CHILDREN_AT_SIGN_UP ? (
          <button type="button" className="add" onClick={() => setDrafts([...drafts, { name: "", classLevel: "" }])}>
            <PlusIcon /> Add another child
          </button>
        ) : null}
      </ObFrame>
    );
  }

  if (step === "interests") {
    return (
      <ObFrame step={2} total={3} mascot="taiwo" title={`Which subjects should ${added.length > 1 ? "your children" : firstName} explore?`}
        text="Pick as many as you like. You can change these any time." error={error} busy={busy}
        canGo={interests.length > 0} onNext={saveInterests} onSkip={() => setStep(added.length ? "log-in" : "done")}>
        <ChoiceTiles multi options={INTERESTS.map((i) => i.value)} selected={interests} onChange={setInterests}
          describe={(o) => {
            const tile = SUBJECT_TILE[o];
            return (
              <>
                {tile ? <span className={`dot ${tile.className}`} aria-hidden="true">{tile.letter}</span> : null}
                {o}
                <small>{INTERESTS.find((i) => i.value === o)?.description}</small>
              </>
            );
          }} />
      </ObFrame>
    );
  }

  return (
    <ObFrame step={3} total={3} mascot="ayo" title={added.length > 1 ? "Your children’s log-ins" : `${firstName}’s log-in`}
      text="Children don’t need an email. They log in with a learner code and password. Print this or write it down somewhere safe."
      nextLabel="Finish" onNext={() => setStep("done")}>
      <p className="btnrow noprint">
        <button type="button" className="btn sec" onClick={() => window.print()}>Print log-in cards</button>
      </p>
      <CredentialCards groupLabel="Class" items={added.map((c) => ({ displayName: c.displayName, learnerCode: c.learnerCode, temporaryPassword: c.temporaryPassword, className: c.classLevel }))} />
      <p className="small mt">You can see each child’s learner code on your dashboard at any time.</p>
    </ObFrame>
  );
}

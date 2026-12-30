"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { addLearnerAction } from "@/lib/actions/learners";

type Added = { displayName: string; learnerCode: string; temporaryPassword: string };

/** "Add learners" button with its pop-up: one at a time, or (school admins) a spreadsheet. */
export function AddLearners({ classes, canUpload }: { classes: readonly { id: string; name: string }[]; canUpload: boolean }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [single, setSingle] = useState(false);
  const [added, setAdded] = useState<Added | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function open() {
    setSingle(!canUpload);
    setAdded(null);
    setError("");
    dialog.current?.showModal();
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    if (data.get("guardianConsent") !== "on") {
      setError("Confirm that a parent or guardian has agreed.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const result = await addLearnerAction({
        displayName: `${data.get("firstName")} ${data.get("lastName")}`.trim(),
        classId: String(data.get("classId") ?? "") || null,
        guardianConsent: true,
      });
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setAdded(result.data);
      form.reset();
      router.refresh();
    } catch {
      setError("Something went wrong. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <p className="mt"><button type="button" className="btn pri" onClick={open}>Add learners</button></p>
      {/* Clicking the dimmed background closes the pop-up. */}
      <dialog ref={dialog} className="sheet" aria-labelledby="add-learners-title"
        onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        <div>
          <h2 id="add-learners-title">Add learners</h2>
          {added ? (
            <>
              <p role="status"><b>{added.displayName}</b> was added. Write these down now: the password is only shown once.</p>
              <p>Learner code <b>{added.learnerCode}</b><br />Starting password <b>{added.temporaryPassword}</b></p>
              <button type="button" className="btn pri" onClick={() => setAdded(null)}>Add another</button>
            </>
          ) : single ? (
            <form className="f" onSubmit={submit}>
              <label>First name<input name="firstName" required maxLength={60} autoComplete="off" /></label>
              <label>Last name<input name="lastName" required maxLength={59} autoComplete="off" /></label>
              {classes.length ? (
                <label>Class
                  <select name="classId">
                    <option value="">No class yet</option>
                    {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </label>
              ) : null}
              <label><input type="checkbox" name="guardianConsent" required /> A parent or guardian of this learner has agreed to TerraLearn holding their details. <a href="https://terralearn.org/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a></label>
              {error ? <p role="alert">{error}</p> : null}
              <button type="submit" className="btn pri" disabled={busy}>{busy ? "Adding…" : "Add learner"}</button>
            </form>
          ) : (
            <>
              <button type="button" className="btn pri" onClick={() => setSingle(true)}>Add individually</button>
              <Link className="btn sec" href="/welcome?step=upload">Upload a spreadsheet</Link>
            </>
          )}
          <button type="button" className="btn sec" onClick={() => dialog.current?.close()}>Close</button>
        </div>
      </dialog>
    </>
  );
}

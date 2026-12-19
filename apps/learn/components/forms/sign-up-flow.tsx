"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ACCOUNT_TYPES, SCHOOL_ROLES, type AccountType, type SchoolRole } from "@terralearn/lms/options";
import { completeSignUpAction } from "@/lib/actions/onboarding";
import { authClient } from "@/lib/auth-client";
import { authErrorMessage } from "@/lib/auth-messages";
import { ACCOUNT_TYPE_COPY, WEBSITE_URL } from "@/lib/brand";
import { LeafTitle } from "../auth-shell";
import { ArrowLeftIcon, CheckIcon, InfoIcon } from "../icons";
import { field, rawField } from "./form-values";
import { GoogleButton } from "./google-button";
import { PasswordField, TextField } from "./password-field";

const SHORT: Record<AccountType, string> = { parent: "a Parent", school: "a School", org: "an Organisation" };

export interface SignUpFlowProps {
  initialType: AccountType | null;
  initialSchoolRole: SchoolRole | null;
  inviteCode: string;
  googleEnabled: boolean;
  /** Set when the person already has an account (for example after Google) but no role yet. */
  signedIn: { name: string; email: string } | null;
}

function ChooseType({ type, onType, onContinue }: { type: AccountType | null; onType: (t: AccountType) => void; onContinue: () => void }) {
  return (
    <>
      <h1 className="title">Let’s get started.</h1>
      <p className="lead">How would you like to use TerraLearn?</p>
      <fieldset className="roles">
        <legend className="sr">Account type</legend>
        {ACCOUNT_TYPES.map((t) => (
          <label key={t} className={type === t ? "role on" : "role"}>
            <input type="radio" name="accountType" value={t} checked={type === t} onChange={() => onType(t)} />
            <span>
              <strong>{ACCOUNT_TYPE_COPY[t].title}</strong>
              <small>{ACCOUNT_TYPE_COPY[t].description}</small>
            </span>
            <span className="tick"><CheckIcon /></span>
          </label>
        ))}
      </fieldset>
      <button type="button" className="btn pri wide" disabled={!type} onClick={onContinue}>
        {type ? `Continue as ${SHORT[type]}` : "Choose an option to continue"}
      </button>
      <p className="alt">Already have an account? <Link href="/log-in">Log in</Link></p>
    </>
  );
}

function ExtraFields({ type, schoolRole, onSchoolRole, inviteCode }: {
  type: AccountType;
  schoolRole: SchoolRole | "";
  onSchoolRole: (r: SchoolRole | "") => void;
  inviteCode: string;
}) {
  if (type === "org") {
    return (
      <>
        <TextField id="organisationName" label="Organisation name" autoComplete="organization" placeholder="e.g. Bright Futures Foundation" />
        <TextField id="jobTitle" label="Your role in the organisation" autoComplete="organization-title" placeholder="e.g. Programme manager" />
      </>
    );
  }
  if (type !== "school") return null;
  return (
    <>
      <div>
        <label className="l" htmlFor="schoolRole">Your role</label>
        <div className="in">
          <select id="schoolRole" name="schoolRole" required value={schoolRole} onChange={(e) => onSchoolRole(SCHOOL_ROLES.find((r) => r.value === e.target.value)?.value ?? "")}>
            <option value="" disabled>Choose one</option>
            {SCHOOL_ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
          </select>
        </div>
      </div>
      {schoolRole === "admin" ? (
        <TextField id="organisationName" label="School name" autoComplete="organization" placeholder="e.g. Greenfield Academy" />
      ) : null}
      {schoolRole === "teacher" ? (
        <>
          <TextField id="inviteCode" label="Invite code from your school" defaultValue={inviteCode} autoComplete="off" />
          <div className="note">
            <InfoIcon />
            <span><b>No code yet?</b> Ask your school administrator to invite you from their TerraLearn dashboard.</span>
          </div>
        </>
      ) : null}
    </>
  );
}

export function SignUpFlow(props: SignUpFlowProps) {
  const router = useRouter();
  const [type, setType] = useState<AccountType | null>(props.initialType);
  const [step, setStep] = useState<"type" | "details">(props.initialType ? "details" : "type");
  const [schoolRole, setSchoolRole] = useState<SchoolRole | "">(props.initialSchoolRole ?? "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [signedIn, setSignedIn] = useState(props.signedIn);

  if (step === "type" || !type) {
    return <ChooseType type={type} onType={setType} onContinue={() => setStep("details")} />;
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!type) return;
    const form = e.currentTarget;
    setBusy(true);
    setError("");

    if (!signedIn) {
      const name = field(form, "name");
      const email = field(form, "email");
      const { error: err } = await authClient.signUp.email({ name, email, password: rawField(form, "password") });
      if (err) {
        setError(authErrorMessage(err));
        setBusy(false);
        return;
      }
      setSignedIn({ name, email });
    }

    const result = await completeSignUpAction({
      accountType: type,
      schoolRole: type === "school" && schoolRole ? schoolRole : undefined,
      organisationName: field(form, "organisationName") || undefined,
      jobTitle: field(form, "jobTitle") || undefined,
      inviteCode: field(form, "inviteCode") || undefined,
    });
    if (!result.ok) {
      setError(result.message);
      setBusy(false);
      return;
    }
    router.replace(result.data.next);
    router.refresh();
  }

  const copy = ACCOUNT_TYPE_COPY[type];
  return (
    <>
      {signedIn ? null : (
        <button type="button" className="back" onClick={() => setStep("type")}><ArrowLeftIcon /> Back</button>
      )}
      <div className="chipwrap">
        <p className="chip">
          {copy.title}
          <button type="button" onClick={() => setStep("type")}>Change</button>
        </p>
      </div>
      <LeafTitle text={signedIn ? "Finish your account" : "Create your account"} />
      <p className="lead">
        {signedIn ? `Signed in as ${signedIn.email}. Just a few more details.` : "It only takes a minute. You can add the rest later."}
      </p>
      <form className="f" onSubmit={submit}>
        {!signedIn && props.googleEnabled ? (
          <>
            <GoogleButton callbackURL={`/sign-up?type=${type}`} />
            <p className="or">or use your email</p>
          </>
        ) : null}
        {error ? <p className="alert" role="alert">{error}</p> : null}
        {signedIn ? null : (
          <>
            <TextField id="name" label="Full name" autoComplete="name" />
            <TextField id="email" label="Email address" type="email" autoComplete="email" placeholder="you@example.com" />
          </>
        )}
        <ExtraFields type={type} schoolRole={schoolRole} onSchoolRole={setSchoolRole} inviteCode={props.inviteCode} />
        {signedIn ? null : (
          <>
            <PasswordField id="password" label="Password" autoComplete="new-password" minLength={8} hint="At least 8 characters." />
            <label className="check">
              <input type="checkbox" name="terms" required />
              <span>
                I agree to the <a href={`${WEBSITE_URL}/terms`} target="_blank" rel="noreferrer">Terms</a> and{" "}
                <a href={`${WEBSITE_URL}/privacy`} target="_blank" rel="noreferrer">Privacy Policy</a>.
              </span>
            </label>
          </>
        )}
        <button type="submit" className="btn pri wide" disabled={busy}>
          {busy ? "Creating your account…" : signedIn ? "Continue" : "Create account"}
        </button>
      </form>
      {signedIn ? null : <p className="alt">Already have an account? <Link href="/log-in">Log in</Link></p>}
    </>
  );
}

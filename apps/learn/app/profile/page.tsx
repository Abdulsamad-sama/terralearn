import type { Metadata } from "next";
import { prisma } from "@terralearn/db";
import Link from "next/link";
import { Suspense } from "react";
import { AppHeader } from "@/components/dashboard/dashboard-parts";
import { requireAccount } from "@/lib/account";
import { EMAIL_CHOICES, loadEmailPreferences } from "@/lib/email-preferences";
import { saveEmailPreferences } from "./actions";
import { ChangePictureButton } from "@/components/learner/episode-card";
import { LearnerShell } from "@/components/learner/learner-shell";
import { characterSrc } from "@/components/learner/picture";
import { loadLearnerPage } from "@/lib/learner/load";

export const metadata: Metadata = { title: "Profile" };

async function Profile({ searchParams }: { searchParams: Promise<{ result?: string }> }) {
  const account = await requireAccount();
  const learner = account.actor.role === "LEARNER";
  const current = learner ? null : await loadEmailPreferences(account.email);
  const { result } = await searchParams;

  if (learner) return <LearnerProfile />;

  return (
    <div className="app">
      <AppHeader name={account.name} />
      <main className="wrap">
        <p><Link href="/dashboard">← Back to dashboard</Link></p>
        <h1>Your profile</h1>
        <p>{account.name}{learner ? "" : ` · ${account.email}`}</p>
        <h2>Email settings</h2>
        {result === "saved" && <p role="status">Your email settings are saved.</p>}
        {result === "error" && <p role="alert">We could not save that. Please try again.</p>}
        {learner ? (
          <p>Learners do not receive emails from us.</p>
        ) : !current ? (
          <p role="alert">Email settings are unavailable right now. Please try again later.</p>
        ) : (
          <form action={saveEmailPreferences} style={{ display: "grid", gap: 12, justifyItems: "start" }}>
            {EMAIL_CHOICES.map(([value, label]) => (
              <label key={value} style={{ display: "flex", gap: 8, minHeight: 32, alignItems: "center" }}>
                <input type="checkbox" name="types" value={value} defaultChecked={Boolean(current[value])} /> {label}
              </label>
            ))}
            <p>You receive a list only if you signed up for it. Account and policy notices are always sent.</p>
            <button type="submit" className="btn pri">Save</button>
            <button type="submit" className="btn out" name="all" value="off">Unsubscribe from all</button>
          </form>
        )}
      </main>
    </div>
  );
}

/** A child's profile: their name, class, code and picture (learners get no emails). */
async function LearnerProfile() {
  const { account, activity, picture } = await loadLearnerPage();
  const code = await prisma.learnerProfile.findUnique({ where: { id: activity.learnerProfileId }, select: { learnerCode: true } });
  return (
    <LearnerShell name={account.name} picture={picture}>
      <section className="lpagehd lprofile">
        <div className="lme-pic">
          <div className="lme-pic-img">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {picture.kind === "photo" ? <img className="photo" src={picture.src} alt="Your picture" /> : <img className="char" src={characterSrc(picture.character)} alt="" />}
          </div>
          <ChangePictureButton />
        </div>
        <div>
          <h1>My profile</h1>
          <dl className="ldl">
            <dt>Name</dt><dd>{account.name}</dd>
            {activity.classLevel ? <><dt>Class</dt><dd>{activity.classLevel}</dd></> : null}
            {code?.learnerCode ? <><dt>Learner code</dt><dd>{code.learnerCode}</dd></> : null}
          </dl>
          <p className="lnote">Ask a grown-up if any of this needs changing. Learners don’t get emails from us.</p>
        </div>
      </section>
    </LearnerShell>
  );
}

export default function ProfilePage(props: { searchParams: Promise<{ result?: string }> }) {
  return (
    <Suspense fallback={null}>
      <Profile {...props} />
    </Suspense>
  );
}


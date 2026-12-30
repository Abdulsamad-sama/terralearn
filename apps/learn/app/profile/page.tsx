import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AppHeader } from "@/components/dashboard/dashboard-parts";
import { requireAccount } from "@/lib/account";
import { EMAIL_CHOICES, loadEmailPreferences } from "@/lib/email-preferences";
import { saveEmailPreferences } from "./actions";

export const metadata: Metadata = { title: "Profile" };

async function Profile({ searchParams }: { searchParams: Promise<{ result?: string }> }) {
  const account = await requireAccount();
  const learner = account.actor.role === "LEARNER";
  const current = learner ? null : await loadEmailPreferences(account.email);
  const { result } = await searchParams;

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

export default function ProfilePage(props: { searchParams: Promise<{ result?: string }> }) {
  return (
    <Suspense fallback={null}>
      <Profile {...props} />
    </Suspense>
  );
}


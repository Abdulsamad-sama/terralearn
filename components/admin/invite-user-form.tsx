"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";

type InviteRole = { id: number; name: string };

export function InviteUserForm({ roles }: { roles: InviteRole[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [roleAssignment, setRoleAssignment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [showSpinner, setShowSpinner] = useState(false);
  const spinnerShownAt = useRef<number | null>(null);

  useEffect(() => {
    if (!isPending) {
      const remaining = spinnerShownAt.current === null
        ? 0
        : Math.max(0, 300 - (Date.now() - spinnerShownAt.current));
      const hideTimer = window.setTimeout(() => {
        spinnerShownAt.current = null;
        setShowSpinner(false);
      }, remaining);
      return () => window.clearTimeout(hideTimer);
    }

    const showTimer = window.setTimeout(() => {
      spinnerShownAt.current = Date.now();
      setShowSpinner(true);
    }, 150);
    return () => window.clearTimeout(showTimer);
  }, [isPending]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isPending) return;
    setError(null);
    setIsPending(true);

    try {
      const response = await fetch("/api/users/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, roleAssignment: Number(roleAssignment) }),
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        const message = typeof result === "object" && result !== null && "error" in result && typeof result.error === "string"
          ? result.error
          : "The invitation could not be sent. Check the details and try again.";
        setError(message);
        return;
      }
      router.push("/cms/collections/users");
      router.refresh();
    } catch {
      setError("The invitation could not be sent. Check your connection and try again.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <form className="terralearn-invite-form" onSubmit={handleSubmit}>
      <label>
        Name
        <input autoComplete="name" maxLength={120} onChange={(event) => setName(event.target.value)} required value={name} />
      </label>
      <label>
        Email address
        <input autoComplete="email" onChange={(event) => setEmail(event.target.value)} required type="email" value={email} />
      </label>
      <label>
        Role
        <select onChange={(event) => setRoleAssignment(event.target.value)} required value={roleAssignment}>
          <option value="">Choose a role</option>
          {roles.map((role) => <option key={role.id} value={role.id}>{role.name}</option>)}
        </select>
      </label>
      {error ? <p className="terralearn-invite-form__error" role="status">{error}</p> : null}
      <div className="terralearn-invite-form__actions">
        <Link href="/cms/collections/users">Cancel</Link>
        <button aria-busy={isPending} disabled={isPending || roles.length === 0} type="submit">
          <span aria-hidden="true" className="terralearn-admin-spinner-slot">
            <span className="terralearn-admin-spinner" data-visible={showSpinner || undefined} />
          </span>
          Send invitation
        </button>
      </div>
      <p className="terralearn-invite-form__status" aria-live="polite">{isPending ? "Sending invitation" : ""}</p>
    </form>
  );
}
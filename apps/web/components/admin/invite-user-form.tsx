"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { adminPath } from "@/lib/cms/routes";

type InviteRole = { id: number; name: string };

async function loadRolesFromApi(): Promise<InviteRole[]> {
  const res = await fetch("/api/roles?limit=100&sort=name&depth=0", { credentials: "include" });
  const data: unknown = await res.json();
  if (
    typeof data === "object" &&
    data !== null &&
    "docs" in data &&
    Array.isArray((data as { docs: unknown[] }).docs)
  ) {
    return (data as { docs: { id: number; name: string }[] }).docs.map(({ id, name }) => ({
      id,
      name,
    }));
  }
  return [];
}

export function InviteUserForm({ roles: initialRoles }: { roles: InviteRole[] }) {
  const router = useRouter();
  const [roles, setRoles] = useState<InviteRole[]>(initialRoles);
  const [rolesLoading, setRolesLoading] = useState(initialRoles.length === 0);
  const [rolesError, setRolesError] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [roleAssignment, setRoleAssignment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [showSpinner, setShowSpinner] = useState(false);
  const spinnerShownAt = useRef<number | null>(null);

  // Auto-fetch when server-side returned empty (e.g. first boot before seed completes).
  // All setState calls happen in .then()/.catch() — never synchronously inside the effect.
  useEffect(() => {
    if (initialRoles.length > 0) return;
    let mounted = true;
    loadRolesFromApi()
      .then((docs) => { if (mounted) { setRoles(docs); setRolesLoading(false); } })
      .catch(() => { if (mounted) { setRolesError(true); setRolesLoading(false); } });
    return () => { mounted = false; };
  }, [initialRoles.length]);

  // Retry handler — called from a click event so synchronous setState is fine
  function handleRetry() {
    setRolesLoading(true);
    setRolesError(false);
    loadRolesFromApi()
      .then((docs) => { setRoles(docs); setRolesLoading(false); })
      .catch(() => { setRolesError(true); setRolesLoading(false); });
  }

  useEffect(() => {
    if (!isPending) {
      const remaining =
        spinnerShownAt.current === null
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
    setSuccess(null);
    setIsPending(true);

    try {
      const response = await fetch("/api/users/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, roleAssignment: Number(roleAssignment) }),
      });
      const result: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const message =
          typeof result === "object" &&
          result !== null &&
          "error" in result &&
          typeof (result as { error: unknown }).error === "string" &&
          (result as { error: string }).error.trim().length > 0
            ? (result as { error: string }).error
            : "The invitation could not be sent. Check the details and try again.";
        setError(message);
        return;
      }
      setSuccess(`Invitation sent to ${email}. The link works once and expires in 72 hours.`);
      setName("");
      setEmail("");
      setRoleAssignment("");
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
        <input
          autoComplete="name"
          maxLength={120}
          onChange={(event) => setName(event.target.value)}
          required
          value={name}
        />
      </label>
      <label>
        Email address
        <input
          autoComplete="email"
          onChange={(event) => setEmail(event.target.value)}
          required
          type="email"
          value={email}
        />
      </label>
      <div>
        <label htmlFor="role-assignment">Role</label>
        {rolesLoading ? (
          <p className="terralearn-invite-form__roles-status" aria-live="polite">
            Loading roles…
          </p>
        ) : rolesError ? (
          <p
            className="terralearn-invite-form__roles-status terralearn-invite-form__roles-error"
            role="alert"
          >
            Could not load roles.{" "}
            <button
              type="button"
              onClick={handleRetry}
              className="terralearn-invite-form__retry"
            >
              Retry
            </button>
          </p>
        ) : roles.length === 0 ? (
          <p className="terralearn-invite-form__roles-status" aria-live="polite">
            No roles found. They are seeded automatically — refresh and try again.
          </p>
        ) : (
          <select
            id="role-assignment"
            onChange={(event) => setRoleAssignment(event.target.value)}
            required
            value={roleAssignment}
          >
            <option value="">Choose a role</option>
            {roles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
          </select>
        )}
      </div>
      {error ? (
        <p className="terralearn-invite-form__error" role="status">
          {error}
        </p>
      ) : null}
      {success ? (
        <p
          className="terralearn-invite-form__success"
          role="status"
          style={{ color: "var(--theme-success-700, #15803d)", fontWeight: 500 }}
        >
          {success}
        </p>
      ) : null}
      <div className="terralearn-invite-form__actions">
        <Link href={adminPath("/collections/users")}>Cancel</Link>
        <button
          aria-busy={isPending}
          disabled={isPending || rolesLoading || roles.length === 0}
          type="submit"
        >
          <span aria-hidden="true" className="terralearn-admin-spinner-slot">
            <span className="terralearn-admin-spinner" data-visible={showSpinner || undefined} />
          </span>
          Send invitation
        </button>
      </div>
      <p className="terralearn-invite-form__status" aria-live="polite">
        {isPending ? "Sending invitation" : ""}
      </p>
    </form>
  );
}
import type { PrintableCredentialItem } from "@terralearn/lms";

/** Cut-out log-in cards (name, learner code, starting password) that print nicely. */
export function CredentialCards({ items, groupLabel }: { items: readonly PrintableCredentialItem[]; groupLabel: string }) {
  return (
    <div className="creds">
      {items.map((c) => (
        <div className="cred" key={c.learnerCode}>
          <b>{c.displayName}</b>
          <dl>
            {c.className ? (<><dt>{groupLabel}</dt><dd>{c.className}</dd></>) : null}
            <dt>Learner code</dt><dd>{c.learnerCode}</dd>
            <dt>Password</dt><dd>{c.temporaryPassword}</dd>
          </dl>
        </div>
      ))}
    </div>
  );
}

"use client";

import Link from "next/link";

export function InviteUserAction() {
  return (
    <Link className="terralearn-invite-action" href="/cms/invite-user">
      Invite new user
    </Link>
  );
}
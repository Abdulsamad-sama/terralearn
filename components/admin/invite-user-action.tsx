"use client";

import Link from "next/link";
import { adminPath } from "@/lib/cms/routes";

export function InviteUserAction() {
  return (
    <div className="terralearn-invite-action-row">
      <Link className="terralearn-invite-action" href={adminPath("/invite-user")}>
        Invite new user
      </Link>
    </div>
  );
}
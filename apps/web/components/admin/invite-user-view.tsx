import { redirect } from "next/navigation";
import { Gutter } from "@payloadcms/ui";
import type { AdminViewServerProps } from "payload";
import { isSystemAdminRequest } from "@/components/payload/access/role-access";
import { InviteUserForm } from "@/components/admin/invite-user-form";
import { adminPath } from "@/lib/cms/routes";

export async function InviteUserView(props: AdminViewServerProps) {
  const { initPageResult } = props;
  const req = initPageResult?.req;
  if (!req?.user) {
    redirect(`${adminPath("/login")}?redirect=${encodeURIComponent(adminPath("/invite-user"))}`);
  }
  if (!(await isSystemAdminRequest(req!))) redirect(adminPath("/unauthorized"));

  const rolesResult = await req.payload.find({
    collection: "roles",
    depth: 0,
    limit: 100,
    sort: "name",
    req,
    overrideAccess: false,
  });
  const roles = rolesResult.docs.map(({ id, name }) => ({ id, name }));

  return (
    <Gutter>
      <section className="terralearn-invite-view">
        <header>
          <p className="terralearn-dashboard-eyebrow">Administration panel</p>
          <h1>Invite a user</h1>
          <p>Send a secure invitation so a staff member can set their own password.</p>
        </header>
        <InviteUserForm roles={roles} />
      </section>
    </Gutter>
  );
}
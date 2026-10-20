import { CreateFirstUserForm } from "@/components/admin/create-first-user-form";

// Thin server-component wrapper registered as admin.components.views.createFirstUser.
// The form handles submission; the users collection beforeChange hook auto-assigns
// the Admin role when no users exist yet (first-boot).
export async function CreateFirstUserView() {
  return <CreateFirstUserForm />;
}

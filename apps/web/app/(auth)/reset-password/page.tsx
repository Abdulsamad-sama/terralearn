import { redirect } from "next/navigation";

/** Redirect old reset-password URL to Payload's built-in page */
export default function ResetPasswordPage() {
  redirect("/admin/reset-password");
}

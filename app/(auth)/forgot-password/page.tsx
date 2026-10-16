import { redirect } from "next/navigation";

/** Redirect old forgot-password URL to Payload's built-in page */
export default function ForgotPasswordPage() {
  redirect("/admin/forgot-password");
}

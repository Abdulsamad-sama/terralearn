import { redirect } from "next/navigation";

/** Redirect old verify-email URL to admin root */
export default function VerifyEmailPage() {
  redirect("/admin");
}

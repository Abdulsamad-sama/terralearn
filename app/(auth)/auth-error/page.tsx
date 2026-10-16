import { redirect } from "next/navigation";

/** Redirect old auth-error URL to admin root */
export default function AuthErrorPage() {
  redirect("/admin");
}

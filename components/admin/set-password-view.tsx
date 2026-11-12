import type { AdminViewServerProps } from "payload";
import { SetPasswordForm } from "@/components/admin/set-password-form";

export async function SetPasswordView(props: AdminViewServerProps) {
  const { searchParams } = props;

  // The token comes from the URL segment /admin/reset/[token]
  // Payload passes the full URL in the request; we extract the token from the path
  const req = (props as { initPageResult?: { req?: { url?: string } } }).initPageResult?.req;
  const url = req?.url ?? "";
  const tokenFromPath = url.split("/reset/")[1]?.split("?")[0] ?? "";

  // Also support ?token= query param as fallback
  const resolvedToken =
    tokenFromPath ||
    (typeof searchParams === "object" && searchParams !== null && "token" in searchParams
      ? String((searchParams as Record<string, string>).token ?? "")
      : "");

  return <SetPasswordForm token={resolvedToken} />;
}

import { getPayload } from "payload";
import config from "@/payload.config";
import { hasSecret } from "@/lib/email/internal";
import { finishPolicyBroadcasts } from "@/lib/email/policy";

export const maxDuration = 60;

/** Daily safety net: finishes policy notices that could not be sent in one go. */
export async function GET(request: Request): Promise<Response> {
  if (!hasSecret(request, process.env.CRON_SECRET)) {
    return new Response("Unauthorized", { status: 401 });
  }
  await finishPolicyBroadcasts(await getPayload({ config }));
  return new Response("ok");
}


import { getPayload, type PayloadRequest } from "payload";
import config from "@/payload.config";
import { canRequest } from "@/components/payload/access/role-access";
import { isBroadcastType } from "@/lib/email/types";
import { getEligibleRecipients } from "@/lib/email/preferences";
import { renderBroadcastForRecipient } from "@/lib/email/broadcast-sender";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await context.params;
  const broadcastId = Number(id);
  if (!Number.isSafeInteger(broadcastId) || broadcastId <= 0) {
    return Response.json({ error: "Invalid broadcast ID." }, { status: 400 });
  }

  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: req.headers });
  if (!user) return Response.json({ error: "Authentication required." }, { status: 401 });

  const authReq = { payload, user, context: {} } as PayloadRequest;
  if (!(await canRequest(authReq, "broadcasts", "read"))) {
    return Response.json({ error: "Forbidden." }, { status: 403 });
  }

  const broadcast = await payload.findByID({
    collection: "broadcasts",
    id: broadcastId,
    depth: 1,
    overrideAccess: true,
  }).catch(() => null);
  if (!broadcast) return Response.json({ error: "Broadcast not found." }, { status: 404 });
  if (!isBroadcastType(broadcast.emailType)) {
    return Response.json({ error: "Invalid email type." }, { status: 400 });
  }

  const [recipients, canSend] = await Promise.all([
    getEligibleRecipients(payload, broadcast.emailType),
    canRequest(authReq, "broadcasts", "send"),
  ]);

  const preview = renderBroadcastForRecipient({
    email: typeof user.email === "string" ? user.email : "preview@terralearn.org",
    emailType: broadcast.emailType,
    subject: broadcast.subject,
    previewText: broadcast.previewText,
    body: broadcast.body,
    topBanner: broadcast.topBanner,
    topBannerLink: broadcast.topBannerLink,
    bottomBanner: broadcast.bottomBanner,
    bottomBannerLink: broadcast.bottomBannerLink,
  });

  return Response.json({
    id: broadcast.id,
    emailType: broadcast.emailType,
    subject: broadcast.subject,
    previewText: broadcast.previewText ?? "",
    status: broadcast.status,
    recipientCount: recipients.length,
    canSend,
    html: preview.html,
  });
}


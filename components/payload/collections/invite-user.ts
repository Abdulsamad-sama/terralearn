import { randomBytes } from "node:crypto";
import { z } from "zod";
import type { Endpoint, PayloadRequest } from "payload";
import { sendUserInvitation } from "@/lib/mail";
import { isSystemAdminRequest } from "@/components/payload/access/role-access";

const inviteSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.email(),
  roleAssignment: z.number().int().positive(),
}).strict();

function jsonResponse(body: Record<string, string | number>, status: number): Response {
  return Response.json(body, { status });
}

export const inviteUserEndpoint: Endpoint = {
  path: "/invite",
  method: "post",
  handler: async (req: PayloadRequest): Promise<Response> => {
    if (!(await isSystemAdminRequest(req))) {
      return jsonResponse({ error: "Forbidden" }, 403);
    }

    let incoming: unknown;
    try {
      if (typeof req.json !== "function") return jsonResponse({ error: "Invalid JSON body" }, 400);
      incoming = await req.json();
    } catch {
      return jsonResponse({ error: "Invalid JSON body" }, 400);
    }

    const parsed = inviteSchema.safeParse(incoming);
    if (!parsed.success) return jsonResponse({ error: "Invalid invitation details" }, 400);

    const role = await req.payload.findByID({
      collection: "roles",
      id: parsed.data.roleAssignment,
      depth: 0,
      overrideAccess: true,
    }).catch(() => null);
    if (!role) return jsonResponse({ error: "The selected role does not exist" }, 400);

    const email = parsed.data.email.trim().toLowerCase();
    const existingUser = await req.payload.find({
      collection: "users",
      where: { email: { equals: email } },
      depth: 0,
      limit: 1,
      overrideAccess: true,
      req,
    });
    if (existingUser.totalDocs > 0) return jsonResponse({ error: "An account with this email already exists" }, 409);

    let userId: number | null = null;

    try {
      const user = await req.payload.create({
        collection: "users",
        data: {
          name: parsed.data.name,
          email,
          password: randomBytes(32).toString("base64url"),
          roleAssignment: role.id,
          status: "invited",
        },
        context: { skipInvitationEmail: true },
        draft: false,
        overrideAccess: true,
        user: req.user ?? undefined,
      });
      userId = user.id;

      await sendUserInvitation(req.payload, user.email);
    } catch (error) {
      if (userId !== null) {
        await req.payload.delete({
          collection: "users",
          id: userId,
          context: { skipAudit: true },
          overrideAccess: true,
          user: req.user ?? undefined,
        }).catch(() => undefined);
      }
      req.payload.logger.error({ err: error, msg: "Failed to send CMS user invitation" });
      return jsonResponse({ error: "Invitation email could not be sent" }, 502);
    }

    return jsonResponse({ id: userId ?? 0, status: "invited" }, 201);
  },
};

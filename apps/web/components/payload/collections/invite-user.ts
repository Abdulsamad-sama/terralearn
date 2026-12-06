import { randomBytes } from "node:crypto";
import { z } from "zod";
import type { Endpoint, Payload, PayloadRequest } from "payload";
import type { Role, User } from "@/payload-types";
import { isSystemAdminRequest } from "@/components/payload/access/role-access";
import { buildUserInvitationEmail } from "@/lib/email";
import { INVITATION_LINK_TTL_HOURS } from "@/lib/cms/invitation";

export const inviteSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email(),
  roleAssignment: z.number().int().positive(),
}).strict();

export type InviteUserInput = z.infer<typeof inviteSchema>;

export type SendMailFn = (args: {
  to: string;
  subject: string;
  html: string;
  text: string;
}) => Promise<unknown>;

export type InviteUserResult =
  | { success: true; status: 201; data: { id: number; status: "invited" } }
  | { success: false; status: 400 | 403 | 409 | 502; error: string };

function jsonResponse(body: Record<string, unknown>, status: number): Response {
  return Response.json(body, { status });
}

async function findRole(payload: Payload, roleId: number): Promise<Role | null> {
  return payload.findByID({
    collection: "roles",
    id: roleId,
    depth: 0,
    overrideAccess: true,
  }).catch(() => null);
}

async function assertEmailAvailable(payload: Payload, email: string): Promise<void> {
  const existingUser = await payload.find({
    collection: "users",
    where: { email: { equals: email.trim().toLowerCase() } },
    depth: 0,
    limit: 1,
    overrideAccess: true,
  });
  if (existingUser.totalDocs > 0) {
    const error = new Error("An account with this email already exists");
    error.name = "EmailConflictError";
    throw error;
  }
}

async function createInvitedUser(
  payload: Payload,
  data: { name: string; email: string; roleId: number },
  actor?: User | { id?: number } | null,
): Promise<User> {
  return payload.create({
    collection: "users",
    data: {
      name: data.name,
      email: data.email.trim().toLowerCase(),
      password: randomBytes(32).toString("base64url"),
      roleAssignment: data.roleId,
      status: "invited",
    },
    context: { skipInvitationEmail: true },
    draft: false,
    overrideAccess: true,
    user: (actor as User | undefined) ?? undefined,
  });
}

async function createInvitationToken(payload: Payload, email: string): Promise<string> {
  const token = await payload.forgotPassword({
    collection: "users",
    data: { email: email.trim().toLowerCase() },
    disableEmail: true,
    expiration: INVITATION_LINK_TTL_HOURS * 60 * 60 * 1000,
    overrideAccess: true,
  });
  if (!token) {
    throw new Error("Payload did not create a password-reset token.");
  }
  return token;
}

async function sendInvitation({
  sendMail,
  email,
  name,
  roleName,
  invitedBy,
  token,
}: {
  sendMail: SendMailFn;
  email: string;
  name: string;
  roleName: string;
  invitedBy: string;
  token: string;
}): Promise<void> {
  const mailContent = buildUserInvitationEmail({
    name,
    roleName,
    invitedBy,
    email,
    token,
    expiresInHours: INVITATION_LINK_TTL_HOURS,
  });
  await sendMail({
    to: email,
    subject: mailContent.subject,
    html: mailContent.html,
    text: mailContent.text,
  });
}

export async function inviteUser({
  payload,
  actor,
  input,
  sendMail = (args) => payload.sendEmail(args),
}: {
  payload: Payload;
  actor?: User | { id?: number; name?: string | null } | null;
  input: InviteUserInput;
  sendMail?: SendMailFn;
}): Promise<InviteUserResult> {
  const role = await findRole(payload, input.roleAssignment);
  if (!role) {
    return { success: false, status: 400, error: "The selected role does not exist" };
  }

  const normalizedEmail = input.email.trim().toLowerCase();

  try {
    await assertEmailAvailable(payload, normalizedEmail);
  } catch {
    return { success: false, status: 409, error: "An account with this email already exists" };
  }

  let createdUserId: number | null = null;
  try {
    const user = await createInvitedUser(
      payload,
      { name: input.name, email: normalizedEmail, roleId: role.id },
      actor,
    );
    createdUserId = user.id;

    const token = await createInvitationToken(payload, normalizedEmail);

    const inviterName = actor?.name?.trim() || "A TerraLearn administrator";
    await sendInvitation({
      sendMail,
      email: normalizedEmail,
      name: user.name,
      roleName: role.name,
      invitedBy: inviterName,
      token,
    });

    return { success: true, status: 201, data: { id: user.id, status: "invited" } };
  } catch (error) {
    if (createdUserId !== null) {
      await payload.delete({
        collection: "users",
        id: createdUserId,
        context: { skipAudit: true },
        overrideAccess: true,
      }).catch(() => undefined);
    }

    payload.logger.error({ err: error, msg: "Failed to send CMS user invitation" });

    const rawMessage = error instanceof Error ? error.message : String(error);
    const trimmedReason = rawMessage.trim().slice(0, 200).trimEnd();
    const reason = trimmedReason || "Unknown error";

    return {
      success: false,
      status: 502,
      error: `Invitation email could not be sent: ${reason}`,
    };
  }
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

    const result = await inviteUser({
      payload: req.payload,
      actor: req.user,
      input: parsed.data,
    });

    if (!result.success) {
      return jsonResponse({ error: result.error }, result.status);
    }

    return jsonResponse(result.data, 201);
  },
};

import "server-only";

export {
  createPayloadEmailAdapter,
  buildPasswordResetEmail,
  buildUserInvitationEmail,
  type UserInvitationEmailParams,
  type MailContent,
} from "@/lib/email";

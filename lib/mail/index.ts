import "server-only";

export {
  createPayloadEmailAdapter,
  buildPasswordResetEmail,
  buildUserInvitationEmail,
  sendUserInvitation,
  type MailContent,
} from "@/lib/email";

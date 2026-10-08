import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { emailOTP } from "better-auth/plugins";
import { prisma } from "@/lib/prisma";

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL as string,
  trustedOrigins: process.env.BETTER_AUTH_TRUSTED_ORIGINS ? process.env.BETTER_AUTH_TRUSTED_ORIGINS.split(",") : [process.env.BETTER_AUTH_URL as string],
  onAPIError: {
    throw: false,
    errorURL: "/auth-error"
  },
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailVerification: {
    requireEmailVerification: true,
    autoSignInAfterVerification: true,
  },
  plugins: [
    emailOTP({
// eslint-disable-next-line @typescript-eslint/no-unused-vars
      async sendVerificationOTP({ email, otp, type }) {
        // Send OTP email regardless of type (it might be "sign-up" internally or "email-verification")
        const { sendVerificationOtpEmail } = await import("@/lib/email");
        await sendVerificationOtpEmail(email, otp);
      },
      sendVerificationOnSignUp: false,
      overrideDefaultEmailVerification: true,
    }),
  ],
  user: {
    deleteUser: {
      enabled: true,
    },
    additionalFields: {
      role: {
        type: "string",
        required: false,
      }
    }
  },
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    sendResetPassword: async ({ user, url }) => {
      // Import dynamically to avoid circular dependencies if any, or just use normal import
      const { sendPasswordResetEmail } = await import("@/lib/email");
      await sendPasswordResetEmail(user.email, user.name, url);
    },
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ["google"]
    }
  },

  databaseHooks: {
    session: {
      create: {
        after: async (session) => {
          try {
            const { prisma } = await import("@/lib/prisma");
            const { sendLoginEmail, sendWelcomeEmail } = await import("@/lib/email");
            
            const user = await prisma.user.findUnique({
              where: { id: session.userId },
              select: { id: true, email: true, name: true, emailVerified: true }
            });
            
            if (!user || !user.email) return;

            // 1. Welcome Email Logic (Idempotent)
            if (user.emailVerified) {
              const welcomeLog = await prisma.auditLog.findFirst({
                where: {
                  actorUserId: user.id,
                  action: "WELCOME_EMAIL_SENT"
                }
              });

              if (!welcomeLog) {
                await sendWelcomeEmail(user.email, user.name || undefined);
                await prisma.auditLog.create({
                  data: {
                    actorUserId: user.id,
                    action: "WELCOME_EMAIL_SENT",
                    entityType: "USER",
                    entityId: user.id,
                    metadata: {},
                  }
                });
              }
            }

            // 2. New Device Detection Logic

            const metadata = {
              userAgent: session.userAgent || "unknown",
              ipAddress: session.ipAddress || "unknown"
            };

            const previousLogins = await prisma.auditLog.findMany({
              where: {
                actorUserId: user.id,
                action: "LOGIN",
              },
              orderBy: { createdAt: 'desc' },
              take: 50
            });

            // Always log the new login
            await prisma.auditLog.create({
              data: {
                actorUserId: user.id,
                action: "LOGIN",
                entityType: "USER",
                entityId: user.id,
                metadata: metadata,
              }
            });

            if (previousLogins.length > 0) {
              const isNewDevice = !previousLogins.some((log) => {
                const logMeta = log.metadata as Record<string, unknown>;
                return logMeta?.userAgent === metadata.userAgent;
              });

              if (isNewDevice) {
                await sendLoginEmail(user.email, user.name || undefined);
              }
            }
          } catch (error) {
            console.error("Failed to process session create hook:", error);
          }
        }
      }
    }
  }
});

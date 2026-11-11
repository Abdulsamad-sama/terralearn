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
      async sendVerificationOTP({ email, otp }) {
        const { sendEmail } = await import("@/lib/email");
        await sendEmail({
          to: email,
          subject: "Your TerraLearn verification code",
          html: `<p>Your verification code is: <strong>${otp}</strong></p>`,
        });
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
        input: false, // Prevents client-supplied role on signup
      }
    }
  },
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    sendResetPassword: async ({ user, url }) => {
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
    user: {
      create: {
        before: async (user) => {
          // Public sign-up is disabled in V1.
          // Check if user has been pre-provisioned by an ADMIN in PostgreSQL
          const { prisma } = await import("@/lib/prisma");
          const existingUser = await prisma.user.findUnique({
            where: { email: user.email },
          });

          // Allow user creation only if pre-provisioned by ADMIN
          if (!existingUser) {
            return false;
          }
        },
      },
    },
    session: {
      create: {
        after: async (session) => {
          try {
            const { prisma } = await import("@/lib/prisma");
            const { sendWelcomeEmail } = await import("@/lib/email");
            
            const user = await prisma.user.findUnique({
              where: { id: session.userId },
              select: { id: true, email: true, name: true, emailVerified: true }
            });
            
            if (!user || !user.email) return;

            // Welcome Email Logic (Idempotent for provisioned users)
            if (user.emailVerified) {
              const welcomeLog = await prisma.auditLog.findFirst({
                where: {
                  actorId: user.id,
                  action: "WELCOME_EMAIL_SENT"
                }
              });

              if (!welcomeLog) {
                await sendWelcomeEmail(user.email, user.name || undefined);
                await prisma.auditLog.create({
                  data: {
                    actorId: user.id,
                    action: "WELCOME_EMAIL_SENT",
                    entityType: "USER",
                    entityId: user.id,
                    metadata: {},
                  }
                });
              }
            }

            // Always log the login event in AuditLog
            await prisma.auditLog.create({
              data: {
                actorId: user.id,
                action: "LOGIN",
                entityType: "USER",
                entityId: user.id,
                metadata: {
                  userAgent: session.userAgent || "unknown",
                  ipAddress: session.ipAddress || "unknown"
                },
              }
            });
          } catch (error) {
            console.error("Failed to process session create hook:", error);
          }
        }
      }
    }
  }
});

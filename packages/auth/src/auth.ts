import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { username } from "better-auth/plugins/username";
import { prisma } from "@terralearn/db";
import { getSignInIpRateLimitMax } from "./sign-in-throttle";

const cookieDomain = process.env.COOKIE_DOMAIN?.trim() || undefined;
const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim() || undefined;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim() || undefined;
const signInIpRateLimitMax = getSignInIpRateLimitMax();

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL?.trim() || "http://localhost:3001",
  secret: process.env.BETTER_AUTH_SECRET,
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
    async sendResetPassword({ user, url }) {
      // TODO: replace console log with transactional email provider once chosen
      console.info(`[auth] Password reset requested for user=${user.id} url=${url}`);
    },
  },
  emailVerification: {
    async sendVerificationEmail({ user, url }) {
      // TODO: replace console log with transactional email provider once chosen
      console.info(`[auth] Verification email requested for user=${user.id} url=${url}`);
    },
  },
  ...(googleClientId && googleClientSecret
    ? {
        socialProviders: {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        },
      }
    : {}),
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "UNASSIGNED",
        input: false,
      },
      mustChangePassword: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
    },
  },
  databaseHooks: {
    account: {
      create: {
        before: async (account) => {
          if (account.providerId === "google") {
            const profile = await prisma.learnerProfile.findUnique({
              where: { userId: account.userId },
              select: { createdByUserId: true },
            });
            if (profile && profile.createdByUserId !== account.userId) {
              throw new Error("School-created learners cannot sign in with Google.");
            }
          }
        },
      },
    },
  },
  advanced: {
    crossSubDomainCookies: cookieDomain
      ? {
          enabled: true,
          domain: cookieDomain,
        }
      : {
          enabled: false,
        },
  },
  rateLimit: {
    enabled: true,
    storage: "database",
    window: 60,
    max: Math.max(100, signInIpRateLimitMax),
    customRules: {
      "/sign-in/email": { window: 60, max: signInIpRateLimitMax },
      "/sign-in/username": { window: 60, max: signInIpRateLimitMax },
      "/request-password-reset": { window: 300, max: 5 },
      "/reset-password": { window: 300, max: 5 },
      "/parent-link/*": { window: 300, max: 10 },
    },
  },
  plugins: [
    username({
      minUsernameLength: 3,
      maxUsernameLength: 32,
      // Allow hyphen so TL-XXXXXX learner codes are valid usernames
      usernameValidator: (value) => /^[a-zA-Z0-9_-]+$/.test(value),
    }),
    nextCookies(),
  ],
});

export type LmsAuth = typeof auth;


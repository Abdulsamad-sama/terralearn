import { PrismaClient } from "./generated/client";

const globalForPrisma = globalThis as unknown as {
  lmsPrisma?: PrismaClient;
};

export const prisma =
  globalForPrisma.lmsPrisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.lmsPrisma = prisma;
}

export * from "./generated/client";

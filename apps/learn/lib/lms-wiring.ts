import "server-only";
import { prisma } from "@terralearn/db";
import { tokens } from "@terralearn/config";

export function getLmsWiringInfo() {
  return {
    brandColor: tokens.colors.green,
    hasPrismaClient: typeof prisma.$connect === "function",
  };
}


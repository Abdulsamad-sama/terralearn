import { timingSafeEqual } from "node:crypto";
import { connection } from "next/server";
import { prisma } from "@terralearn/db";

/** Adult account emails, for policy notices sent by apps/web. Fails closed. */
export async function GET(request: Request) {
  await connection();
  const secret = process.env.INTERNAL_API_SECRET;
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret ?? ""}`);
  if (!secret || given.length !== expected.length || !timingSafeEqual(given, expected)) {
    return new Response("Unauthorized", { status: 401 });
  }
  const users = await prisma.user.findMany({
    where: { role: { notIn: ["LEARNER", "UNASSIGNED"] } },
    select: { email: true },
  });
  return Response.json(
    { emails: users.map((user: { email: string }) => user.email) },
    { headers: { "cache-control": "no-store" } },
  );
}


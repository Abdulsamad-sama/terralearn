import { prisma } from "./lib/prisma";

async function main() {
  const updatedUser = await prisma.user.update({
    where: { email: 'hamzatabdulsamad34@gmail.com' },
    data: { role: 'ADMIN' }
  });
  console.log("Set role to ADMIN for:", updatedUser.email);
}
main().catch(console.error);

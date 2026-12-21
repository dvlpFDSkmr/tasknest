// creates two test accounts with hashed passwords

import "dotenv/config";
import { hashPassword } from "@/lib/password";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const adminHash = await hashPassword("Admin@2026");
  const memberHash = await hashPassword("Member@2026");

  // upsert : update + insert
  // if email exists UPDATE it, otherwise insert it

  // An ADMIN
  await prisma.user.upsert({
    where: { email: "admin@tasknest.dev" },
    update: { password: adminHash, role: "ADMIN" }, // hash stored not actual password
    create: { email: "admin@tasknest.dev", password: adminHash, role: "ADMIN" },
  });

  // A USER
  await prisma.user.upsert({
    where: { email: "dev@tasknest.dev" },
    update: { password: memberHash, role: "MEMBER" }, // hash stored not actual password
    create: { email: "dev@tasknest.dev", password: memberHash, role: "MEMBER" },
  });

  console.log("Seeded admin@tasknest.dev (ADMIN) and dev@tasknest.dev (MEMBER)");
}

main()
  .catch((error) => {
    console.log(error);
    process.exit(1); // on error makes the command fail visibly.
  })
  .finally(() => {
    prisma.$disconnect();
  });

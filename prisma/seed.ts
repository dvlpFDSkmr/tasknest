// Creates test accounts with hashed passwords, plus sample tasks for each user.
// Needs the schema from Exercise 6.15 (User.name and Task.userId).

import "dotenv/config";
import { hashPassword } from "@/lib/password";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const adminHash = await hashPassword("Admin@2026");
  const devHash = await hashPassword("Dev@2026");
  const ashaHash = await hashPassword("Asha@2026");

  // upsert: if the email exists UPDATE it, otherwise CREATE it.
  // It returns the user, so we can use admin.id, dev.id and asha.id below.
  const admin = await prisma.user.upsert({
    where: { email: "admin@tasknest.dev" },
    update: { name: "Admin", password: adminHash, role: "ADMIN" },
    create: { name: "Admin", email: "admin@tasknest.dev", password: adminHash, role: "ADMIN" },
  });

  const dev = await prisma.user.upsert({
    where: { email: "dev@tasknest.dev" },
    update: { name: "Dev", password: devHash, role: "MEMBER" },
    create: { name: "Dev", email: "dev@tasknest.dev", password: devHash, role: "MEMBER" },
  });

  const asha = await prisma.user.upsert({
    where: { email: "asha@tasknest.dev" },
    update: { name: "Asha", password: ashaHash, role: "MEMBER" },
    create: { name: "Asha", email: "asha@tasknest.dev", password: ashaHash, role: "MEMBER" },
  });

  // Remove these three users' old tasks first, so running the seed twice makes no duplicates.
  await prisma.task.deleteMany({
    where: { userId: { in: [admin.id, dev.id, asha.id] } },
  });

  await prisma.task.createMany({
    data: [
      // Admin
      { title: "Review new members", description: "Check who signed up this week", userId: admin.id },
      { title: "Set up database", description: "Install PostgreSQL", status: "COMPLETED", userId: admin.id },

      // Dev
      { title: "Write project README", description: "Explain how to run TaskNest", userId: dev.id },
      { title: "Learn about JWT", description: "Read the jwt.io introduction", userId: dev.id },
      { title: "Build the login page", description: "Exercises L.1 to L.9", status: "COMPLETED", userId: dev.id },

      // Asha
      { title: "Buy milk", description: "2 litres", userId: asha.id },
      { title: "Pay electricity bill", status: "COMPLETED", userId: asha.id },
    ],
  });

  console.log("Seeded 3 users (1 ADMIN, 2 MEMBERS) and 7 tasks");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1); // makes the command fail visibly
  })
  .finally(() => prisma.$disconnect());
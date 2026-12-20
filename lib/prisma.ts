import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

function createPrismaClient() {
    // an adapter with the connection string, then return new PrismaClient({ adapter }) 
    const adapter = new PrismaPg({
        connectionString: process.env.DATABASE_URL
    });
    return new PrismaClient({ adapter })
}

// to survive hot reload
const g = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = g.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
    g.prisma = prisma;
}

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

function requireDatabaseUrl(): string {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. Configure a PostgreSQL URL (Neon pooled connection works well on Vercel).",
    );
  }
  return url;
}

/**
 * Deferred Prisma singleton so importing this module works during Next.js build
 * (no DATABASE_URL required until the database is accessed).
 */
export function getPrisma(): PrismaClient {
  const cached = globalForPrisma.prisma;
  if (cached) return cached;
  const client = new PrismaClient({
    adapter: new PrismaPg({ connectionString: requireDatabaseUrl() }),
    log: ["error", "warn"],
  });
  globalForPrisma.prisma = client;
  return client;
}

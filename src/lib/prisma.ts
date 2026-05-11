import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

/** Pooled URL for serverless: standard Neon / Vercel Postgres env names. */
function requireDatabaseUrl(): string {
  const url =
    process.env.DATABASE_URL?.trim() ||
    process.env.POSTGRES_PRISMA_URL?.trim() ||
    process.env.POSTGRES_URL?.trim();
  if (!url) {
    throw new Error(
      "Missing Postgres connection string. Set DATABASE_URL (or POSTGRES_PRISMA_URL / POSTGRES_URL) in Vercel Project → Environment Variables.",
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

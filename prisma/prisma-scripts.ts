/** Prisma singleton for CLI scripts (seed, migrate helpers). Loads .env and uses pg adapter against Postgres only. */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

function firstPostgresUrl(): string | undefined {
  const keys = [
    "DATABASE_URL",
    "DATABASE_URL_UNPOOLED",
    "POSTGRES_PRISMA_URL",
    "POSTGRES_URL",
  ] as const;
  for (const key of keys) {
    const raw = process.env[key]?.trim();
    if (
      raw &&
      (raw.startsWith("postgres://") || raw.startsWith("postgresql://"))
    ) {
      return raw;
    }
  }
}

export function createPrismaForScripts(): PrismaClient {
  const url = firstPostgresUrl();
  if (!url) {
    throw new Error(
      "DATABASE_URL должен быть postgres:// или postgresql:// (Neon). Убери старый SQLite `file:` из .env и вставь строку из Neon.",
    );
  }
  return new PrismaClient({
    adapter: new PrismaPg({ connectionString: url }),
    log: ["warn", "error"],
  });
}

/**
 * Prisma for CLI scripts: грузим CJS `index.js` (там Postgres), не `client.ts` —
 * у Prisma 7 `internal/class.ts` может остаться со sqlite после generate.
 */
import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { PrismaPg } from "@prisma/adapter-pg";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const prismaIndex = path.join(scriptDir, "..", "src", "generated", "prisma", "index.js");

const require = createRequire(import.meta.url);
const { PrismaClient } = require(prismaIndex) as {
  PrismaClient: new (options: unknown) => {
    $disconnect(): Promise<void>;
    product: {
      deleteMany(args?: unknown): Promise<unknown>;
      createMany(args: unknown): Promise<unknown>;
      updateMany(args: unknown): Promise<unknown>;
    };
  };
};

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

export function createPrismaForScripts() {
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

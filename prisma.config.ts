// CLI (migrate, db seed, Studio) reads the datasource URL from this file — not from schema.prisma.
// Neon: prefer DIRECT_URL (non‑pooling) here and DATABASE_URL (pooling) at runtime — see Neon + Prisma docs.
import "dotenv/config";
import { defineConfig } from "prisma/config";

const GENERATE_ONLY_PLACEHOLDER =
  "postgresql://_prisma_config_placeholder:_prisma@127.0.0.1:5432/_generate_only";

function migrationDatabaseUrl(): string {
  const direct = process.env.DIRECT_URL?.trim();
  if (direct) return direct;
  const database = process.env.DATABASE_URL?.trim();
  if (database) return database;

  // `postinstall` runs `prisma generate` before env may exist; generate does not connect to the DB.
  const argv = process.argv.join(" ");
  const needsRealDatabaseUrl =
    /\bmigrate\b/.test(argv) ||
    /\bdb\s+(push|pull|seed|execute)\b/.test(argv) ||
    /\bstudio\b/.test(argv);

  if (needsRealDatabaseUrl) {
    throw new Error(
      "Set DATABASE_URL (or DIRECT_URL for Neon migrations) in .env for Prisma CLI. See .env.example.",
    );
  }

  return GENERATE_ONLY_PLACEHOLDER;
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "npx tsx prisma/seed.ts",
  },
  datasource: {
    url: migrationDatabaseUrl(),
  },
});

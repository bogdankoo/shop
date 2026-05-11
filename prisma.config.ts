// CLI (migrate, Studio, etc.) reads the datasource URL here — not from schema.prisma.
// Neon+Vercel may expose DATABASE_URL, DATABASE_URL_UNPOOLED, POSTGRES_* — see .env.example.
import "dotenv/config";
import { defineConfig } from "prisma/config";

/** Not used for real connections during `prisma generate` when no env is set. */
const GENERATE_ONLY_PLACEHOLDER =
  "postgresql://_prisma_config_placeholder:_prisma@127.0.0.1:5432/_generate_only";

/**
 * Prefer direct/unpooled for migrations, then any string the Vercel/Neon integration provides.
 */
function migrationDatabaseUrl(): string {
  const url =
    process.env.DIRECT_URL?.trim() ||
    process.env.DATABASE_URL_UNPOOLED?.trim() ||
    process.env.DATABASE_URL?.trim() ||
    process.env.POSTGRES_URL?.trim() ||
    process.env.POSTGRES_PRISMA_URL?.trim();

  return url ?? GENERATE_ONLY_PLACEHOLDER;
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

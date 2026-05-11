// CLI (migrate, db seed, Studio) reads the datasource URL from this file — not from schema.prisma.
// Neon: prefer DIRECT_URL (non‑pooling) here and DATABASE_URL (pooling) at runtime — see Neon + Prisma docs.
import "dotenv/config";
import { defineConfig } from "prisma/config";

function migrationDatabaseUrl(): string {
  const direct = process.env.DIRECT_URL?.trim();
  if (direct) return direct;
  const database = process.env.DATABASE_URL?.trim();
  if (database) return database;
  throw new Error(
    "Set DATABASE_URL (or DIRECT_URL for Neon migrations) in .env for Prisma CLI. See .env.example.",
  );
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

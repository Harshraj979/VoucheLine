import "dotenv/config";
import { defineConfig } from "prisma/config";

// `prisma generate` never connects to the database, but `env()` throws
// when DATABASE_URL is unset — which breaks fresh installs and CI builds
// that have no secrets yet. Fall back to a dummy URL for config
// resolution only; real connections go through the pg Pool in
// src/lib/prisma.ts, which still fails fast when DATABASE_URL is missing.
const databaseUrl =
  process.env.DATABASE_URL ??
  "postgresql://localhost:5432/vouchline-placeholder";

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: databaseUrl,
  },
});

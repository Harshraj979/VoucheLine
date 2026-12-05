import "dotenv/config";
import { defineConfig } from "prisma/config";

// Dummy fallback lets `prisma generate` run on fresh installs without .env; runtime connects via src/lib/prisma.ts.
const databaseUrl =
  process.env.DATABASE_URL ??
  "postgresql://localhost:5432/vouchline-placeholder";

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: databaseUrl,
  },
});

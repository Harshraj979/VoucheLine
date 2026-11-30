import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { Pool } from "pg";

declare global {
  var __vouchlinePrisma: PrismaClient | undefined;
}

function createPrismaClient(): PrismaClient {
  // Fail fast: there is no hard-coded fallback connection string. The old
  // fallback contained a real database password committed to the repo.
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set. Set it in .env — see .env.example.");
  }
  const pool = new Pool({ connectionString });
  const adapter = new PrismaPg(pool);
  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

export const prisma = globalThis.__vouchlinePrisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalThis.__vouchlinePrisma = prisma;
}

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

function getClient(): PrismaClient {
  if (!globalThis.__vouchlinePrisma) {
    globalThis.__vouchlinePrisma = createPrismaClient();
  }
  return globalThis.__vouchlinePrisma;
}

/**
 * Lazily-created client behind a Proxy: importing this module (e.g.
 * during `next build`'s page-data collection, or a production build
 * with no DATABASE_URL present) must not require a connection string
 * or open a pool. The connection is established on first use, where
 * a missing DATABASE_URL is still fail-fast with a clear error.
 * All existing call sites (`prisma.user.…`, `prisma.$transaction`, …)
 * keep working unchanged; methods are bound to the real client.
 */
export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = getClient() as unknown as Record<string | symbol, unknown>;
    const value = client[prop];
    return typeof value === "function"
      ? (value as (...args: unknown[]) => unknown).bind(client)
      : value;
  },
});

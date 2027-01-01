import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as {
  libsqlClient?: ReturnType<typeof createClient>;
};

export function getClient() {
  if (!globalForDb.libsqlClient) {
    globalForDb.libsqlClient = createClient({
      url: process.env.DATABASE_URL || "file:./local.db",
      authToken: process.env.DATABASE_AUTH_TOKEN || undefined,
    });
  }
  return globalForDb.libsqlClient;
}

export const db = drizzle(getClient(), { schema });
export type DB = typeof db;

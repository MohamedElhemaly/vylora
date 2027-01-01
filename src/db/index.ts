import { createClient as createWebClient } from "@libsql/client/web";
import { createClient as createNodeClient, type Client } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as {
  libsqlClient?: Client;
  drizzleDb?: ReturnType<typeof drizzle<typeof schema>>;
};

export function getClient(): Client {
  if (!globalForDb.libsqlClient) {
    const url = process.env.DATABASE_URL?.trim() || "file:./local.db";
    const authToken = process.env.DATABASE_AUTH_TOKEN?.trim() || undefined;
    const isRemote =
      url.startsWith("libsql://") ||
      url.startsWith("https://") ||
      url.startsWith("http://");

    globalForDb.libsqlClient = isRemote
      ? (createWebClient({ url, authToken }) as unknown as Client)
      : createNodeClient({ url, authToken });
  }
  return globalForDb.libsqlClient;
}

export function getDb() {
  if (!globalForDb.drizzleDb) {
    globalForDb.drizzleDb = drizzle(getClient(), { schema });
  }
  return globalForDb.drizzleDb;
}

// Lazy proxy so importing `db` never fails at module-load time on serverless hosts
export const db = new Proxy({} as ReturnType<typeof drizzle<typeof schema>>, {
  get(_target, prop, receiver) {
    return Reflect.get(getDb(), prop, receiver);
  },
});

export type DB = ReturnType<typeof drizzle<typeof schema>>;

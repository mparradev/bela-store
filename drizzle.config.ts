import { defineConfig } from "drizzle-kit";

const url = process.env.DATABASE_URL ?? "file:./local.db";
const isRemote = url.startsWith("libsql://") || url.startsWith("https://");

export default defineConfig({
  dialect: isRemote ? "turso" : "sqlite",
  schema: "./db/schema.ts",
  out: "./db/migrations",
  dbCredentials: {
    url,
    ...(isRemote ? { authToken: process.env.DATABASE_AUTH_TOKEN || undefined } : {}),
  },
});

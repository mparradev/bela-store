import { defineConfig } from "drizzle-kit";
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

const url = process.env.DATABASE_URL || "postgresql://postgres:postgres@127.0.0.1:5432/mimo_bazar";

export default defineConfig({
  dialect: "postgresql",
  schema: "./db/schema.ts",
  out: "./supabase/migrations",
  dbCredentials: {
    url,
  },
});

import { Pool } from "pg";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "./schema";

const configuredUrl = process.env.DATABASE_URL;
const hasDatabaseUrl = Boolean(configuredUrl && /^postgres(?:ql)?:\/\//i.test(configuredUrl) && !/\[SENSITIVE\]|\[YOUR-|<[^>]+>|TU_CONTRASE/i.test(configuredUrl));
if (!hasDatabaseUrl) {
  throw new Error("DATABASE_URL no está configurada. Añade la URI PostgreSQL de Supabase en .env.local y reinicia el servidor.");
}

const connectionUrl = new URL(configuredUrl!);
const isSupabase = /(?:^|\.)supabase\.(?:co|com)$/i.test(connectionUrl.hostname);
if (isSupabase) {
  // node-postgres lets SSL parameters in the URL override the ssl object.
  // Keep certificate and hostname verification enabled for Supabase.
  for (const key of ["ssl", "sslmode", "sslrootcert", "sslcert", "sslkey", "uselibpqcompat"]) {
    connectionUrl.searchParams.delete(key);
  }
}

export const pool = new Pool({
  connectionString: connectionUrl.toString(),
  max: 1,
  ssl: isSupabase ? { ca: readFileSync(join(process.cwd(), "prod-ca-2021.crt"), "utf8"), rejectUnauthorized: true } : undefined,
});

export const db = drizzle(pool, { schema });

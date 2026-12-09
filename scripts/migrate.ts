import { loadEnvConfig } from "@next/env";
import { migrate } from "drizzle-orm/node-postgres/migrator";

loadEnvConfig(process.cwd());

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url || !/^postgres(?:ql)?:\/\//i.test(url) || /\[SENSITIVE\]|\[YOUR-|<[^>]+>|TU_CONTRASE/i.test(url)) {
    throw new Error("Configura DATABASE_URL con la contraseña real de PostgreSQL de Supabase antes de migrar.");
  }

  const { db, pool } = await import("@/db/connection");
  try {
    await migrate(db, { migrationsFolder: "./supabase/migrations" });
    console.info("Migraciones de Supabase aplicadas correctamente.");
  } finally {
    await pool.end();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});

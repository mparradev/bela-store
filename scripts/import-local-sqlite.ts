import { loadEnvConfig } from "@next/env";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";

loadEnvConfig(process.cwd());

const tables = [
  "users", "brands", "categories", "products", "product_images", "product_variants",
  "addresses", "accounts", "sessions", "verification_tokens", "favorites",
  "orders", "order_items", "inventory_movements", "banners", "settings",
] as const;
const booleanColumns = new Set(["active", "featured", "is_new", "is_default"]);
const dateColumns = new Set(["created_at", "updated_at", "expires", "email_verified", "inventory_restored_at"]);

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url || !/^postgres(?:ql)?:\/\//i.test(url) || /\[SENSITIVE\]|\[YOUR-|<[^>]+>|TU_CONTRASE/i.test(url)) {
    throw new Error("Configura DATABASE_URL con la contraseña real de PostgreSQL de Supabase antes de importar.");
  }

  const sourcePath = resolve(process.cwd(), "local.db");
  if (!existsSync(sourcePath)) throw new Error("No se encontró local.db en la raíz del proyecto.");

  const loadModule = createRequire(import.meta.url);
  const { DatabaseSync }: { DatabaseSync: new (path: string, options: { readOnly: boolean }) => { prepare: (sql: string) => { all: () => Record<string, unknown>[] }; close: () => void } } = loadModule("node:sqlite");
  const source = new DatabaseSync(sourcePath, { readOnly: true });
  const { pool } = await import("@/db/connection");
  const target = await pool.connect();
  const imported: string[] = [];

  try {
    await target.query("BEGIN");
    for (const table of tables) {
      const sourceRows = source.prepare(`SELECT * FROM "${table}"`).all();
      if (sourceRows.length === 0) continue;
      const columns = Object.keys(sourceRows[0]);
      const names = columns.map((column) => `"${column}"`).join(", ");
      const placeholders = columns.map((_, index) => `$${index + 1}`).join(", ");
      const statement = `INSERT INTO "${table}" (${names}) VALUES (${placeholders}) ON CONFLICT DO NOTHING`;
      let count = 0;

      for (const row of sourceRows) {
        const values = columns.map((column) => {
          const value = row[column];
          if (value === null || value === undefined) return null;
          if (booleanColumns.has(column)) return Boolean(value);
          if (dateColumns.has(column)) return new Date(Number(value));
          return value;
        });
        const result = await target.query(statement, values);
        count += result.rowCount ?? 0;
      }
      imported.push(`${table}: ${count}/${sourceRows.length}`);
    }
    await target.query("COMMIT");
    console.info(`Importación completada (${imported.join(", ")}).`);
  } catch (error) {
    await target.query("ROLLBACK");
    throw error;
  } finally {
    target.release();
    await pool.end();
    source.close();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});

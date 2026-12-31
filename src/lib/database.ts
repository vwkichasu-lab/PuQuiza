import { readFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { Pool } from "pg";

type Row = Record<string, unknown>;
type Database = { query: (sql: string, values?: unknown[]) => Promise<Row[]> };
const shared = globalThis as typeof globalThis & {puitDatabase?: Promise<Database>};

async function openDatabase(): Promise<Database> {
  if (process.env.DATABASE_URL) {
    const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
    return {query: async (sql, values = []) => (await pool.query(sql, values)).rows as Row[]};
  }
  if (process.env.VERCEL) throw new Error("A PostgreSQL database is required on Vercel.");
  const folder = process.env.PUIT_DATA_DIR ? path.resolve(process.env.PUIT_DATA_DIR) : path.join(process.cwd(), ".data");
  await mkdir(folder, {recursive: true});
  const db = new DatabaseSync(path.join(folder, "portal.sqlite"));
  db.exec("PRAGMA busy_timeout = 10000; PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON");
  return {query: async (sql, values = []) => {
    const ordered: (string | number | null)[] = [];
    const statement = sql.replace(/\$(\d+)/g, (_, n: string) => {
      const v = values[Number(n) - 1];
      ordered.push(v === null || v === undefined ? null : typeof v === "number" ? v : String(v));
      return "?";
    });
    return db.prepare(statement).all(...ordered) as Row[];
  }};
}

export function getDatabase() {
  shared.puitDatabase ??= openDatabase().then(async db => {
    const migration = await readFile(path.join(process.cwd(), "migrations", "001_portal.sql"), "utf8");
    for (const sql of migration.split(";").map(s => s.trim()).filter(Boolean)) await db.query(sql);
    return db;
  }).catch(error => { shared.puitDatabase = undefined; throw error; });
  return shared.puitDatabase;
}

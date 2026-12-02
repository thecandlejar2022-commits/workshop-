import fs from "node:fs";
import path from "node:path";
import initSqlJs, { type Database, type SqlValue } from "sql.js";

const DB_PATH = path.resolve(process.cwd(), process.env["DB_PATH"] || "backend/candlejar.db");
const SCHEMA_PATH = path.resolve(process.cwd(), "backend", "schema.sql");

declare global {
  var __tcjSqlDbPromise: Promise<Database> | undefined;
}

async function createDatabase(): Promise<Database> {
  const SQL = await initSqlJs({
    locateFile: (file: string) =>
      path.resolve(process.cwd(), "node_modules", "sql.js", "dist", file),
  });

  const existingBuffer = fs.existsSync(DB_PATH) ? fs.readFileSync(DB_PATH) : undefined;
  const db = existingBuffer ? new SQL.Database(existingBuffer) : new SQL.Database();

  const schemaSql = fs.readFileSync(SCHEMA_PATH, "utf-8");
  db.exec(schemaSql);
  persistDatabase(db);
  return db;
}

export function persistDatabase(db: Database): void {
  const data = db.export();
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

export async function getDatabase(): Promise<Database> {
  if (!globalThis.__tcjSqlDbPromise) {
    globalThis.__tcjSqlDbPromise = createDatabase();
  }
  return globalThis.__tcjSqlDbPromise;
}

export function queryAll<T extends Record<string, SqlValue>>(
  db: Database,
  sql: string,
  params: SqlValue[] = [],
): T[] {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows: T[] = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject() as T);
  }
  stmt.free();
  return rows;
}

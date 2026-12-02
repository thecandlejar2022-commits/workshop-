import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import type { Database as SqlJsDatabase } from "sql.js";
import sqliteSchema from "./schema.sql?raw";
import mysqlSchema from "./schema.mysql.sql?raw";

/**
 * Database access with two backends:
 * - MySQL / MariaDB when DB_NAME (or DATABASE_URL) is set — use this in production (e.g. Hostinger).
 * - SQLite file via sql.js otherwise — handy for local development.
 * Tables are created automatically on first use in both cases.
 * All SQL in the app is written to run on both (plain `?` placeholders, no dialect-specific functions).
 */
export type SqlParam = string | number | null;

export type Db = {
  dialect: "mysql" | "sqlite";
  all<T>(sql: string, params?: SqlParam[]): Promise<T[]>;
  run(sql: string, params?: SqlParam[]): Promise<void>;
};

declare global {
  var __tcjDbPromise: Promise<Db> | undefined;
}

function isMySqlConfigured(): boolean {
  return Boolean(process.env["DATABASE_URL"] || process.env["DB_NAME"]);
}

/** Splits a schema file into single statements (comments removed). */
function splitStatements(sql: string): string[] {
  return sql
    .split("\n")
    .filter((line) => !line.trim().startsWith("--"))
    .join("\n")
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
}

// ---------------- MySQL ----------------

async function createMySqlDb(): Promise<Db> {
  const mysql = await import("mysql2/promise");
  const url = process.env["DATABASE_URL"];
  const pool = url
    ? mysql.createPool({ uri: url, connectionLimit: 5, charset: "utf8mb4" })
    : mysql.createPool({
        host: process.env["DB_HOST"] || "localhost",
        port: Number(process.env["DB_PORT"] || 3306),
        user: process.env["DB_USER"] ?? "",
        password: process.env["DB_PASSWORD"] ?? "",
        database: process.env["DB_NAME"] ?? "",
        connectionLimit: 5,
        charset: "utf8mb4",
      });

  for (const statement of splitStatements(mysqlSchema)) {
    await pool.query(statement);
  }
  console.log("[db] MySQL connected; tables are ready.");

  return {
    dialect: "mysql",
    async all<T>(sql: string, params: SqlParam[] = []) {
      const [rows] = await pool.execute(sql, params);
      return rows as T[];
    },
    async run(sql: string, params: SqlParam[] = []) {
      await pool.execute(sql, params);
    },
  };
}

// ---------------- SQLite (sql.js) ----------------
// Keeps the whole database in memory and rewrites the file on every change:
// only suitable for a single process on a persistent, writable disk.

function locateSqlJsFile(file: string): string {
  try {
    return createRequire(import.meta.url).resolve(`sql.js/dist/${file}`);
  } catch {
    return path.resolve(process.cwd(), "node_modules", "sql.js", "dist", file);
  }
}

async function createSqliteDb(): Promise<Db> {
  const { default: initSqlJs } = await import("sql.js");
  const dbPath = path.resolve(process.cwd(), process.env["DB_PATH"] || "backend/candlejar.db");
  const SQL = await initSqlJs({ locateFile: locateSqlJsFile });
  const existing = fs.existsSync(dbPath) ? fs.readFileSync(dbPath) : undefined;
  const db: SqlJsDatabase = existing ? new SQL.Database(existing) : new SQL.Database();

  // Writes to a temp file then renames it, so a crash mid-write cannot corrupt the database.
  const persist = () => {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    const tmpPath = `${dbPath}.${process.pid}.tmp`;
    fs.writeFileSync(tmpPath, Buffer.from(db.export()));
    fs.renameSync(tmpPath, dbPath);
  };

  db.exec(sqliteSchema);
  persist();

  return {
    dialect: "sqlite",
    async all<T>(sql: string, params: SqlParam[] = []) {
      const stmt = db.prepare(sql);
      try {
        stmt.bind(params);
        const rows: T[] = [];
        while (stmt.step()) rows.push(stmt.getAsObject() as T);
        return rows;
      } finally {
        stmt.free();
      }
    },
    async run(sql: string, params: SqlParam[] = []) {
      db.run(sql, params);
      persist();
    },
  };
}

export async function getDb(): Promise<Db> {
  if (!globalThis.__tcjDbPromise) {
    globalThis.__tcjDbPromise = (isMySqlConfigured() ? createMySqlDb() : createSqliteDb()).catch(
      (error) => {
        // Allow a retry on the next request (e.g. MySQL was briefly unreachable).
        globalThis.__tcjDbPromise = undefined;
        console.error("[db] Failed to initialise database:", error);
        throw error;
      },
    );
  }
  return globalThis.__tcjDbPromise;
}

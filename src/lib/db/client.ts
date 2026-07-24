import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";

// Single shared connection, reused across hot-reloads in dev.
declare global {
  // eslint-disable-next-line no-var
  var __schoolos_db__: DatabaseSync | undefined;
}

const DB_PATH = path.join(process.cwd(), "data", "schoolos.db");

function createConnection(): DatabaseSync {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA foreign_keys = ON;");

  const schemaPath = path.join(process.cwd(), "src", "lib", "db", "schema.sql");
  const schema = fs.readFileSync(schemaPath, "utf-8");
  db.exec(schema);

  return db;
}

export function getDb(): DatabaseSync {
  if (!global.__schoolos_db__) {
    global.__schoolos_db__ = createConnection();
  }
  return global.__schoolos_db__;
}

// Small helpers so call sites read like a query builder instead of raw prepare/run boilerplate.
export function all<T = any>(sql: string, params: Record<string, any> = {}): T[] {
  const stmt = getDb().prepare(sql);
  return stmt.all(params) as T[];
}

export function get<T = any>(sql: string, params: Record<string, any> = {}): T | undefined {
  const stmt = getDb().prepare(sql);
  return stmt.get(params) as T | undefined;
}

export function run(sql: string, params: Record<string, any> = {}) {
  const stmt = getDb().prepare(sql);
  return stmt.run(params);
}

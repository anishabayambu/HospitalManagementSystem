import mysql, { type Pool } from "mysql2/promise";

// A single pooled connection shared across the app (and preserved across
// Next.js dev-mode hot reloads via globalThis so we don't exhaust MySQL's
// max_connections while iterating locally).
declare global {
  // eslint-disable-next-line no-var
  var __meridianPool: Pool | undefined;
}

function createPool(): Pool {
  return mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "meridian_hms",
    waitForConnections: true,
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
    queueLimit: 0,
    dateStrings: true,
    decimalNumbers: true,
  });
}

export const pool: Pool = globalThis.__meridianPool ?? createPool();

if (process.env.NODE_ENV !== "production") {
  globalThis.__meridianPool = pool;
}

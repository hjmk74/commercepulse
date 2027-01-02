import mysql from "mysql2/promise";
import dotenv from "dotenv";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const backendRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../../");
dotenv.config({ path: resolve(backendRoot, ".env") });

// TiDB Cloud public endpoints require TLS. Keep local MySQL development unchanged.
const useTLS =
  process.env.DB_SSL === "true" ||
  (process.env.NODE_ENV === "production" && process.env.DB_SSL !== "false");

export const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "commercepulse",
  ...(useTLS ? { ssl: { minVersion: "TLSv1.2" } } : {}),
  waitForConnections: true,
  connectionLimit: 10,
  decimalNumbers: true,
  dateStrings: true,
});

export async function pingDatabase() {
  const connection = await pool.getConnection();
  try {
    await connection.ping();
  } finally {
    connection.release();
  }
}

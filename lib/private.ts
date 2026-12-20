import "server-only";
import { createPool, type Pool } from "mysql2/promise";
import { seal } from "./seal";

let pool: Pool | undefined;

function databaseOptions() {
  const {
    MYSQL_HOST, MYSQL_PORT, MYSQL_DATABASE, MYSQL_USER,
    MYSQL_PASSWORD, MYSQL_CA_BASE64, DATABASE_URL,
  } = process.env;

  const cloud = [MYSQL_HOST, MYSQL_PORT, MYSQL_DATABASE, MYSQL_USER,
    MYSQL_PASSWORD, MYSQL_CA_BASE64].some(value => value !== undefined);

  if (!cloud) {
    if (!DATABASE_URL || process.env.NODE_ENV === "production") {
      throw new Error("Missing CAHD MySQL configuration");
    }
    const local = new URL(DATABASE_URL);
    if (local.protocol !== "mysql:" ||
        !["localhost", "127.0.0.1", "[::1]"].includes(local.hostname)) {
      throw new Error("DATABASE_URL is reserved for local development");
    }
    return {
      host: local.hostname === "[::1]" ? "::1" : local.hostname,
      port: Number(local.port || 3306),
      user: decodeURIComponent(local.username),
      password: decodeURIComponent(local.password),
      database: decodeURIComponent(local.pathname.slice(1)),
      connectionLimit: 3,
    };
  }

  const port = Number(MYSQL_PORT);
  if (!MYSQL_HOST?.trim() || !MYSQL_USER?.trim() || !MYSQL_DATABASE?.trim() ||
      !MYSQL_PASSWORD || !MYSQL_CA_BASE64 || !Number.isInteger(port) ||
      port < 1 || port > 65535) {
    throw new Error("Incomplete Aiven MySQL settings or invalid port");
  }

  const ca = Buffer.from(MYSQL_CA_BASE64, "base64").toString("utf8");
  if (!ca.includes("-----BEGIN CERTIFICATE-----") ||
      !ca.includes("-----END CERTIFICATE-----")) {
    throw new Error("MYSQL_CA_BASE64 must contain the encoded Aiven CA certificate");
  }

  return {
    host: MYSQL_HOST.trim(),
    port,
    user: MYSQL_USER.trim(),
    password: MYSQL_PASSWORD,
    database: MYSQL_DATABASE.trim(),
    ssl: {
  ca,
  rejectUnauthorized: true,
  verifyIdentity: true,
},
    connectionLimit: 3,
    maxIdle: 2,
    idleTimeout: 60000,
    waitForConnections: true,
    queueLimit: 20,
    connectTimeout: 15000,
    enableKeepAlive: true,
  };
}

// Configuration check only. The first query opens the actual connection.
export function isDatabaseConfigured(): boolean {
  try {
    databaseOptions();
    return true;
  } catch {
    return false;
  }
}

export function db(): Pool {
  if (pool) return pool;
  return (pool = createPool(databaseOptions()));
}

export async function saveComplaint(id: string, payload: unknown) {
  const publicKey = process.env.COMPLAINT_PUBLIC_KEY;
  if (!publicKey) throw new Error("Missing COMPLAINT_PUBLIC_KEY");
  const envelope = seal(payload, publicKey.replace(/\\n/g, "\n"));
  await db().execute(
    "INSERT INTO complaints(reference,envelope) VALUES (?,?) ON DUPLICATE KEY UPDATE reference=reference",
    [id, JSON.stringify(envelope)],
  );
  return id;
}

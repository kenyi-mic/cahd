import mysql from "mysql2/promise";
import { createRequire } from "node:module";
import { createSecureContext } from "node:tls";

const require = createRequire(import.meta.url);
const { loadEnvConfig } = require("@next/env");

// Load environment variables from .env.local
loadEnvConfig(process.cwd(), true);

const {
  MYSQL_HOST,
  MYSQL_PORT,
  MYSQL_USER,
  MYSQL_PASSWORD,
  MYSQL_DATABASE,
  MYSQL_CA_BASE64,
} = process.env;

async function testConnection() {
  let connection;

  try {
    console.log("🔄 Connecting to Aiven MySQL...\n");

    // Validate environment variables
    const required = {
      MYSQL_HOST,
      MYSQL_PORT,
      MYSQL_USER,
      MYSQL_PASSWORD,
      MYSQL_DATABASE,
      MYSQL_CA_BASE64,
    };

    for (const [key, value] of Object.entries(required)) {
      if (!value) {
        throw new Error(`Missing environment variable: ${key}`);
      }
    }

    // Decode SSL certificate
    const ca = Buffer.from(
      MYSQL_CA_BASE64,
      "base64"
    ).toString("utf8");

    createSecureContext({ ca });

    // Establish database connection
    connection = await mysql.createConnection({
      host: MYSQL_HOST,
      port: Number(MYSQL_PORT),
      user: MYSQL_USER,
      password: MYSQL_PASSWORD,
      database: MYSQL_DATABASE,
      ssl: {
        ca,
        rejectUnauthorized: true,
        verifyIdentity: true,
      },
      connectTimeout: 15000,
    });

    console.log("✅ Connected to Aiven MySQL successfully!");

    // Test database connection
    const [result] = await connection.query(`
      SELECT
        DATABASE() AS database_name,
        VERSION() AS mysql_version,
        NOW() AS server_time
    `);

    console.log("\n📊 Database information:");
    console.table(result);

    // Verify SSL connection
    const [ssl] = await connection.query(
      "SHOW SESSION STATUS LIKE 'Ssl_cipher'"
    );

    if (!ssl[0]?.Value) {
      throw new Error("SSL connection is not active.");
    }

    console.log("🔐 SSL connection verified:", ssl[0].Value);

    // List available tables
    const [tables] = await connection.query("SHOW TABLES");

    console.log("\n📋 Available tables:");
    console.table(tables);

    // Check required CAHD tables
    const requiredTables = ["complaints", "donations"];

    for (const table of requiredTables) {
      await connection.execute(
        `SELECT 1 FROM \`${table}\` LIMIT 0`
      );

      console.log(`✅ Table '${table}' is accessible.`);
    }

    console.log("\n🚀 All database connection tests passed!");
  } catch (error) {
    console.error("\n❌ Database connection test failed.");
    console.error("Error code:", error.code || "N/A");
    console.error("Message:", error.message);

    process.exitCode = 1;
  } finally {
    if (connection) {
      await connection.end();
      console.log("\n🔌 Database connection closed.");
    }
  }
}

testConnection();
import "server-only";
import { createPool, type Pool } from "mysql2/promise";
import { seal } from "./seal";
let pool: Pool;
export function db() {
  if (!process.env.DATABASE_URL) throw Error("MySQL is not configured");
  return (pool ??= createPool(process.env.DATABASE_URL));
}
export async function saveComplaint(id: string, payload: unknown) {
  const envelope = seal(
    payload,
    process.env.COMPLAINT_PUBLIC_KEY!.replace(/\\n/g, "\n"),
  );
  await db().execute(
    "INSERT INTO complaints(reference,envelope) VALUES (?,?) ON DUPLICATE KEY UPDATE reference=reference",
    [id, JSON.stringify(envelope)],
  );
  return id;
}

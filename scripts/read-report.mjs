import { privateDecrypt, createDecipheriv } from "node:crypto";
import { readFileSync } from "node:fs";
const row = JSON.parse(readFileSync(0, "utf8"));
const b = (s) => Buffer.from(s, "base64");
const key = privateDecrypt(
  { key: readFileSync(process.argv[2]), oaepHash: "sha256" },
  b(row.key),
);
const decipher = createDecipheriv("aes-256-gcm", key, b(row.iv));
decipher.setAuthTag(b(row.tag));
console.log(
  Buffer.concat([
    decipher.update(b(row.ciphertext)),
    decipher.final(),
  ]).toString(),
);

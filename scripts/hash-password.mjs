// npm run admin:hash -- 'הסיסמה'  →  ערך ל-ADMIN_PASSWORD_HASH (במקום ADMIN_PASSWORD).
import { randomBytes, scryptSync } from "node:crypto";
const pass = process.argv[2];
if (!pass || pass.length < 10) {
  console.error("Usage: npm run admin:hash -- '<password, at least 10 characters>'");
  process.exit(1);
}
const salt = randomBytes(16).toString("hex");
console.log(`scrypt:${salt}:${scryptSync(pass, salt, 32).toString("hex")}`);

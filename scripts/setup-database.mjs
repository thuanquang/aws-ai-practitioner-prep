import { readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import postgres from "postgres";

function unquote(value) {
  const trimmed = value.trim();
  if (trimmed.length >= 2 && ((trimmed[0] === '"' && trimmed.at(-1) === '"') || (trimmed[0] === "'" && trimmed.at(-1) === "'"))) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

async function loadLocalEnvironment() {
  for (const filename of [".env", ".env.local"]) {
    try {
      const contents = await readFile(path.join(process.cwd(), filename), "utf8");
      for (const line of contents.split(/\r?\n/)) {
        const match = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
        if (!match || process.env[match[1]]) continue;
        process.env[match[1]] = unquote(match[2]);
      }
    } catch (error) {
      if (error?.code !== "ENOENT") throw error;
    }
  }
}

await loadLocalEnvironment();

const databaseUrl = process.env.DATABASE_URL?.replace(/\s+/gu, "").trim();
if (!databaseUrl) {
  console.error("DATABASE_URL is missing. Add it to .env.local (see README.md).");
  process.exit(1);
}

const sql = postgres(databaseUrl, { prepare: false, max: 1, onnotice: () => {} });

// Wait briefly for a database that is still starting.
for (let attempt = 1; ; attempt++) {
  try {
    await sql`SELECT 1`;
    break;
  } catch (error) {
    if (attempt >= 30) throw error;
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
}

await sql.unsafe(await readFile(path.join(process.cwd(), "db", "schema.sql"), "utf8"));

console.log("Database is ready.");
await sql.end();

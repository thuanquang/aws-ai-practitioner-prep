import postgres from "postgres";

let database: postgres.Sql | undefined;

/** Lazily connects on the server so builds never need a database. Works with any Postgres, including Neon. */
export function getDb(): postgres.Sql {
  if (database) return database;
  const databaseUrl = process.env.DATABASE_URL?.replace(/\s+/gu, "").trim();
  if (!databaseUrl) throw new Error("Database is not configured.");
  database = postgres(databaseUrl, { prepare: false, max: 5, idle_timeout: 20 });
  return database;
}

export async function checkDatabase(): Promise<void> {
  await getDb()`SELECT 1`;
}

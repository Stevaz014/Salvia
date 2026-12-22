import { Pool, QueryResult, QueryResultRow } from "pg";
import { initializeDatabase } from "./init-db";

declare global {
  // eslint-disable-next-line no-var
  var __salviaPool: Pool | undefined;
  // eslint-disable-next-line no-var
  var __salviaDbInitPromise: Promise<void> | undefined;
}

function getPool(): Pool {
  if (!global.__salviaPool) {
    const connectionString =
      process.env.DATABASE_URL ||
      "postgresql://salvia:salvia_secret_change_me@localhost:5432/salvia";
    global.__salviaPool = new Pool({
      connectionString,
      max: 10,
      idleTimeoutMillis: 30000,
    });
  }
  return global.__salviaPool;
}

export async function ensureDb(): Promise<Pool> {
  const pool = getPool();
  if (!global.__salviaDbInitPromise) {
    global.__salviaDbInitPromise = initializeDatabase(pool).catch((err) => {
      global.__salviaDbInitPromise = undefined;
      throw err;
    });
  }
  await global.__salviaDbInitPromise;
  return pool;
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<QueryResult<T>> {
  const pool = await ensureDb();
  return pool.query<T>(text, params);
}

import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import * as schema from './schema';

const dbUrl = process.env.DATABASE_URL || 'file:local.db';
const isLocalFile = dbUrl.startsWith('file:');

const client = createClient({
  url: dbUrl,
  authToken: isLocalFile ? undefined : process.env.DATABASE_AUTH_TOKEN,
});

let pragmasReady: Promise<void> | null = null;

/**
 * Configure SQLite WAL mode and busy timeout for local file databases so the
 * Next.js server and worker process can access the same DB concurrently.
 */
export function ensureSqlitePragmas(): Promise<void> {
  if (!isLocalFile || process.env.NEXT_PHASE === 'phase-production-build') {
    return Promise.resolve();
  }
  if (!pragmasReady) {
    pragmasReady = (async () => {
      await client.execute('PRAGMA journal_mode = WAL;');
      await client.execute('PRAGMA busy_timeout = 5000;');
      await client.execute('PRAGMA synchronous = NORMAL;');
    })().catch((err) => {
      pragmasReady = null;
      console.error('[DB] Failed to apply SQLite PRAGMAs:', err);
    });
  }
  return pragmasReady;
}

if (isLocalFile && process.env.NEXT_PHASE !== 'phase-production-build') {
  void ensureSqlitePragmas();
}

export const db = drizzle(client, { schema });

// Keep the raw client for edge cases if needed
export const raw = client;

let isInitialized = false;

export async function seed() {
  if (isInitialized) return;
  // Seed logic if needed
  isInitialized = true;
}

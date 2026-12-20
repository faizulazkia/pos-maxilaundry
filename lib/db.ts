import { Pool } from 'pg';

declare global {
  var __mlPool: Pool | undefined;
}

function createPool(): Pool {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error('DATABASE_URL belum diisi. Salin .env.example ke .env.local dan isi URL Neon.');
  }
  return new Pool({
    connectionString: url,
    ssl: /(localhost|127\.0\.0\.1|\[::1\])/.test(url) ? undefined : { rejectUnauthorized: false },
    max: 5,
    idleTimeoutMillis: 20000,
    connectionTimeoutMillis: 15000,
  });
}

export function pool(): Pool {
  if (!globalThis.__mlPool) {
    globalThis.__mlPool = createPool();
  }
  return globalThis.__mlPool;
}

export async function query<T extends Record<string, unknown> = Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
) {
  return pool().query<T>(text, params as never[]);
}

export async function one<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T | null> {
  const result = await query(text, params);
  return (result.rows[0] as T | undefined) ?? null;
}

export async function all<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T[]> {
  const result = await query(text, params);
  return result.rows as T[];
}

export async function val<T = unknown>(text: string, params: unknown[] = [], fallback: T | null = null): Promise<T | null> {
  const row = await one<Record<string, unknown>>(text, params);
  const first = row ? Object.values(row)[0] : undefined;
  return first == null ? fallback : (first as T);
}

export async function exec(text: string, params: unknown[] = []): Promise<number> {
  const result = await query(text, params);
  return result.rowCount ?? 0;
}

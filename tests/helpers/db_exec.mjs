// Menjalankan SQL pada basis data uji. SQL diambil dari argumen pertama.
// Contoh: node tests/helpers/db_exec.mjs "SELECT NOW()"
//         node tests/helpers/db_exec.mjs "TRUNCATE transactions RESTART IDENTITY CASCADE"
import pg from 'pg';
import { databaseUrl } from './env.mjs';

const sql = process.argv.slice(2).join(' ').trim();
if (!sql) {
  console.error('SQL belum diberikan.');
  process.exit(1);
}

const url = databaseUrl();
const client = new pg.Client({
  connectionString: url,
  ssl: /(localhost|127\.0\.0\.1|\[::1\])/.test(url) ? undefined : { rejectUnauthorized: false },
});

try {
  await client.connect();
  const hasil = await client.query(sql);
  const baris = Array.isArray(hasil) ? hasil.flatMap((r) => r.rows ?? []) : hasil.rows ?? [];
  process.stdout.write(JSON.stringify({ ok: true, rowCount: hasil.rowCount ?? baris.length, rows: baris }));
} catch (err) {
  console.error(JSON.stringify({ ok: false, error: String(err?.message ?? err) }));
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}

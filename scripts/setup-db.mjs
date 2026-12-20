import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import pg from 'pg';

const envPath = '.env.local';
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!match || line.trimStart().startsWith('#')) continue;
    if (!process.env[match[1]]) process.env[match[1]] = match[2].replace(/^["']|["']$/g, '');
  }
}

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('DATABASE_URL belum diisi. Buat web/.env.local dari .env.example.');
  process.exit(1);
}

const client = new pg.Client({
  connectionString: url,
  ssl: /(localhost|127\.0\.0\.1|\[::1\])/.test(url) ? undefined : { rejectUnauthorized: false },
});

const captions = [
  ['tampak-depan.jpeg', 'Tampak depan outlet'],
  ['mesin-cuci-dan-pengering.jpeg', 'Mesin cuci dan pengering'],
  ['rak.jpeg', 'Rak penyimpanan cucian'],
  ['setrika.jpeg', 'Proses setrika'],
  ['timbangan.jpeg', 'Timbangan cucian'],
];

try {
  await client.connect();
  await client.query('BEGIN');
  await client.query(readFileSync('db/schema.sql', 'utf8'));
  await client.query(readFileSync('db/seed.sql', 'utf8'));

  for (const [index, [file, caption]] of captions.entries()) {
    const path = join('public', 'uploads', file);
    if (!existsSync(path)) continue;
    await client.query(
      `INSERT INTO gallery (file_path, caption, kategori, urutan, is_active, image_data, image_mime)
       VALUES ($1, $2, 'Fasilitas', $3, TRUE, $4, 'image/jpeg')`,
      [file, caption, index + 1, readFileSync(path)],
    );
  }

  await client.query('COMMIT');
  console.log('Schema dan data awal berhasil dipasang.');
} catch (error) {
  await client.query('ROLLBACK');
  console.error('Gagal memasang database:', error);
  process.exitCode = 1;
} finally {
  await client.end();
}

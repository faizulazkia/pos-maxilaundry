import { existsSync, readFileSync } from 'node:fs';

/** Muat .env.local tanpa menimpa variabel lingkungan yang sudah diset. */
export function loadLocalEnv(path = '.env.local') {
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, 'utf8').split(/\r?\n/)) {
    const cocok = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!cocok || line.trimStart().startsWith('#')) continue;
    const nilai = cocok[2].replace(/^["']|["']$/g, '');
    if (!process.env[cocok[1]]) process.env[cocok[1]] = nilai;
  }
}

export function databaseUrl() {
  loadLocalEnv();
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL belum diisi.');
  return url;
}

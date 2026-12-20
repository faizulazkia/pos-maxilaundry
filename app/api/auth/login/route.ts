import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { one, exec } from '@/lib/db';
import { createSession } from '@/lib/auth';

type LoginBody = {
  username?: string;
  password?: string;
  area?: 'admin' | 'pos';
};

export async function POST(request: Request) {
  let body: LoginBody;
  try {
    body = (await request.json()) as LoginBody;
  } catch {
    return NextResponse.json({ ok: false, pesan: 'Data login tidak valid.' }, { status: 400 });
  }

  const username = (body.username || '').trim();
  const password = body.password || '';
  const area = body.area === 'pos' ? 'pos' : 'admin';

  const row = await one<{
    id: number;
    username: string;
    nama: string;
    role: 'owner' | 'editor' | 'kasir';
    password_hash: string;
    is_active: boolean;
  }>('SELECT id, username, nama, role, password_hash, is_active FROM users WHERE username = $1', [username]);

  const hash = row?.password_hash || '$2y$10$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidin';
  const cocok = await bcrypt.compare(password, hash);

  if (!row || !row.is_active || !cocok) {
    return NextResponse.json({ ok: false, pesan: 'Username atau password salah.' }, { status: 401 });
  }

  if (area === 'admin' && row.role === 'kasir') {
    return NextResponse.json({ ok: false, pesan: 'Akun kasir hanya bisa membuka panel POS.' }, { status: 403 });
  }
  if (area === 'pos' && row.role === 'editor') {
    return NextResponse.json({ ok: false, pesan: 'Akun editor tidak bisa membuka kasir.' }, { status: 403 });
  }

  await createSession({ uid: row.id, username: row.username, nama: row.nama, role: row.role });
  await exec('UPDATE users SET last_login = NOW() WHERE id = $1', [row.id]);

  return NextResponse.json({ ok: true, redirect: area === 'pos' ? '/pos' : '/admin' });
}

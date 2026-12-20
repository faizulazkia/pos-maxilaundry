import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { one } from '@/lib/db';

export type Role = 'owner' | 'editor' | 'kasir';

export type SessionUser = {
  uid: number;
  username: string;
  nama: string;
  role: Role;
};

const COOKIE = 'ml_session';
const MAX_AGE = 60 * 60 * 24 * 7;

function secret(): Uint8Array {
  const value = process.env.AUTH_SECRET;
  if (!value && process.env.APP_ENV === 'production') {
    throw new Error('AUTH_SECRET wajib diisi di produksi.');
  }
  return new TextEncoder().encode(value || 'maxilaundry-dev-secret-ganti-di-produksi');
}

export async function createSession(user: SessionUser): Promise<void> {
  const token = await new SignJWT({
    uid: user.uid,
    username: user.username,
    nama: user.nama,
    role: user.role,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secret());

  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.APP_ENV === 'production',
    path: '/',
    maxAge: MAX_AGE,
  });
}

export async function destroySession(): Promise<void> {
  (await cookies()).delete(COOKIE);
}

export async function getSession(): Promise<SessionUser | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, secret());
    const uid = Number(payload.uid);
    if (!Number.isInteger(uid)) return null;

    const row = await one<{
      id: number;
      username: string;
      nama: string;
      role: Role;
      is_active: boolean;
    }>('SELECT id, username, nama, role, is_active FROM users WHERE id = $1', [uid]);

    if (!row || !row.is_active) return null;
    return { uid: row.id, username: row.username, nama: row.nama, role: row.role };
  } catch {
    return null;
  }
}

export function hasRole(user: SessionUser | null, roles: Role[]): boolean {
  return user !== null && roles.includes(user.role);
}

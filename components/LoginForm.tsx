'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginForm({ area }: { area: 'admin' | 'pos' }) {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [pesan, setPesan] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setPesan('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, area }),
      });
      const data = (await res.json()) as { ok: boolean; pesan?: string; redirect?: string };
      if (!res.ok || !data.ok) {
        setPesan(data.pesan || 'Login gagal.');
        return;
      }
      router.push(data.redirect || '/');
      router.refresh();
    } catch {
      setPesan('Tidak dapat menghubungi server.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit}>
      {pesan && <div className="alert alert-danger small">{pesan}</div>}
      <div className="mb-3">
        <label className="form-label small fw-semibold" htmlFor="username">Username</label>
        <input id="username" className="form-control" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" required />
      </div>
      <div className="mb-4">
        <label className="form-label small fw-semibold" htmlFor="password">Password</label>
        <input id="password" type="password" className="form-control" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
      </div>
      <button className="btn btn-primary w-100" disabled={loading}>
        {loading ? 'Memeriksa...' : 'Masuk'}
      </button>
    </form>
  );
}

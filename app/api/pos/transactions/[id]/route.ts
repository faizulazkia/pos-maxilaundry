import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { all, one, pool } from '@/lib/db';

type Params = { params: Promise<{ id: string }> };

type TrxRow = {
  id: number;
  kode_transaksi: string;
  total: string;
  metode_bayar: string;
  status_bayar: string;
  jumlah_bayar: string;
  kembalian: string;
  order_id: number | null;
};

type PatchBody = {
  status_bayar?: unknown;
  metode_bayar?: unknown;
  jumlah_bayar?: unknown;
};

const METODE = ['tunai', 'transfer', 'qris'];

function bilangan(v: unknown): number {
  const n = typeof v === 'string' ? Number(v.replace(/[^0-9.\-]/g, '')) : Number(v);
  return Number.isFinite(n) ? n : 0;
}

function bulat(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

async function penjaga(): Promise<Response | null> {
  const user = await getSession();
  if (!user) return NextResponse.json({ ok: false, pesan: 'Silakan login terlebih dahulu.' }, { status: 401 });
  if (user.role === 'editor') return NextResponse.json({ ok: false, pesan: 'Akses ditolak.' }, { status: 403 });
  return null;
}

export async function GET(_request: Request, { params }: Params) {
  const tolak = await penjaga();
  if (tolak) return tolak;

  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ ok: false, pesan: 'Transaksi tidak valid.' }, { status: 400 });
  }

  const trx = await one<Record<string, unknown>>(
    `SELECT t.*, u.nama AS kasir, o.kode_order
     FROM transactions t
     LEFT JOIN users u ON u.id = t.user_id
     LEFT JOIN orders o ON o.id = t.order_id
     WHERE t.id = $1`,
    [id],
  );
  if (!trx) return NextResponse.json({ ok: false, pesan: 'Transaksi tidak ditemukan.' }, { status: 404 });

  const items = await all(
    'SELECT * FROM transaction_items WHERE transaction_id = $1 ORDER BY id',
    [id],
  );
  return NextResponse.json({ ok: true, transaksi: trx, items });
}

export async function PATCH(request: Request, { params }: Params) {
  const tolak = await penjaga();
  if (tolak) return tolak;

  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ ok: false, pesan: 'Transaksi tidak valid.' }, { status: 400 });
  }

  const trx = await one<TrxRow>('SELECT * FROM transactions WHERE id = $1', [id]);
  if (!trx) return NextResponse.json({ ok: false, pesan: 'Transaksi tidak ditemukan.' }, { status: 404 });

  let body: PatchBody;
  try {
    body = (await request.json()) as PatchBody;
  } catch {
    return NextResponse.json({ ok: false, pesan: 'Data pembayaran tidak valid.' }, { status: 400 });
  }

  const total = bulat(Number(trx.total));
  const metode = String(body.metode_bayar ?? trx.metode_bayar);
  const metodeAkhir = METODE.includes(metode) ? metode : 'tunai';
  const mintaLunas = String(body.status_bayar ?? trx.status_bayar) === 'lunas';
  let bayar = bulat(bilangan(body.jumlah_bayar));
  if (bayar < 0) bayar = 0;

  const statusAkhir = !mintaLunas || bayar < total ? 'belum_bayar' : 'lunas';
  if (statusAkhir === 'belum_bayar') bayar = 0;
  const kembalian = statusAkhir === 'lunas' ? bulat(Math.max(0, bayar - total)) : 0;

  await one(
    `UPDATE transactions
     SET status_bayar = $1, metode_bayar = $2, jumlah_bayar = $3, kembalian = $4
     WHERE id = $5
     RETURNING id`,
    [statusAkhir, metodeAkhir, bayar, kembalian, id],
  );

  return NextResponse.json({
    ok: true,
    status_bayar: statusAkhir,
    metode_bayar: metodeAkhir,
    jumlah_bayar: bayar,
    kembalian,
  });
}

export async function DELETE(_request: Request, { params }: Params) {
  const tolak = await penjaga();
  if (tolak) return tolak;
  const user = await getSession();
  if (user?.role !== 'owner') {
    return NextResponse.json({ ok: false, pesan: 'Hanya owner yang boleh menghapus transaksi.' }, { status: 403 });
  }

  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ ok: false, pesan: 'Transaksi tidak valid.' }, { status: 400 });
  }

  const client = await pool().connect();
  try {
    await client.query('BEGIN');
    const ada = await client.query<{ order_id: number | null; kode_transaksi: string }>(
      'SELECT order_id, kode_transaksi FROM transactions WHERE id = $1 FOR UPDATE',
      [id],
    );
    if (!ada.rows[0]) {
      await client.query('ROLLBACK');
      return NextResponse.json({ ok: false, pesan: 'Transaksi tidak ditemukan.' }, { status: 404 });
    }
    const kode = ada.rows[0].kode_transaksi;
    const orderId = ada.rows[0].order_id;

    await client.query('DELETE FROM transactions WHERE id = $1', [id]);
    if (orderId && orderId > 0) {
      await client.query("UPDATE orders SET status = 'dikonfirmasi' WHERE id = $1", [orderId]);
    }

    await client.query('COMMIT');
    return NextResponse.json({ ok: true, pesan: `Transaksi ${kode} dihapus.` });
  } catch {
    try {
      await client.query('ROLLBACK');
    } catch {}
    return NextResponse.json({ ok: false, pesan: 'Gagal menghapus transaksi.' }, { status: 500 });
  } finally {
    client.release();
  }
}

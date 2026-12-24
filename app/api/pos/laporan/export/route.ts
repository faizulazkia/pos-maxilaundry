import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { all } from '@/lib/db';
import { angka, rp, tgl } from '@/lib/format';

function tglValid(v: unknown): string | null {
  const s = String(v ?? '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const [y, m, d] = s.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return s;
}

function escCsv(v: unknown): string {
  const s = String(v ?? '');
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export async function GET(request: Request) {
  const user = await getSession();
  if (!user) {
    return NextResponse.json({ ok: false, pesan: 'Silakan login terlebih dahulu.' }, { status: 401 });
  }
  if (user.role === 'editor') {
    return NextResponse.json({ ok: false, pesan: 'Akses ditolak.' }, { status: 403 });
  }

  const url = new URL(request.url);
  let dari = tglValid(url.searchParams.get('dari'));
  let sampai = tglValid(url.searchParams.get('sampai'));
  if (!dari || !sampai) {
    return NextResponse.json({ ok: false, pesan: 'Rentang tanggal wajib diisi.' }, { status: 400 });
  }
  if (dari > sampai) [dari, sampai] = [sampai, dari];

  const rentang = `(created_at AT TIME ZONE 'Asia/Jakarta')::date BETWEEN $1::date AND $2::date`;
  const p = [dari, sampai];

  const ringkas = await all<{ jml: number; omzet: string; lunas: string; belum: string; diskon: string }>(
    `SELECT COUNT(*)::int AS jml,
            COALESCE(SUM(total), 0) AS omzet,
            COALESCE(SUM(CASE WHEN status_bayar = 'lunas' THEN total ELSE 0 END), 0) AS lunas,
            COALESCE(SUM(CASE WHEN status_bayar = 'belum_bayar' THEN total ELSE 0 END), 0) AS belum,
            COALESCE(SUM(diskon), 0) AS diskon
     FROM transactions
     WHERE ${rentang}`,
    p,
  );
  const perHari = await all<{ tgl: string; jml: number; lunas: string; belum: string }>(
    `SELECT (created_at AT TIME ZONE 'Asia/Jakarta')::date::text AS tgl,
            COUNT(*)::int AS jml,
            COALESCE(SUM(CASE WHEN status_bayar = 'lunas' THEN total ELSE 0 END), 0) AS lunas,
            COALESCE(SUM(CASE WHEN status_bayar = 'belum_bayar' THEN total ELSE 0 END), 0) AS belum
     FROM transactions
     WHERE ${rentang}
     GROUP BY (created_at AT TIME ZONE 'Asia/Jakarta')::date ORDER BY 1 ASC`,
    p,
  );
  const perMetode = await all<{ metode_bayar: string; jml: number; total: string }>(
    `SELECT metode_bayar, COUNT(*)::int AS jml, COALESCE(SUM(total), 0) AS total
     FROM transactions
     WHERE ${rentang}
     GROUP BY metode_bayar ORDER BY total DESC`,
    p,
  );
  const perKategori = await all<{ kategori: string; qty: string; total: string }>(
    `SELECT COALESCE(s.kategori, 'Lainnya') AS kategori,
            COALESCE(SUM(ti.qty), 0) AS qty,
            COALESCE(SUM(ti.subtotal), 0) AS total
     FROM transaction_items ti
     JOIN transactions t ON t.id = ti.transaction_id
     LEFT JOIN services s ON s.id = ti.service_id
     WHERE (t.created_at AT TIME ZONE 'Asia/Jakarta')::date BETWEEN $1::date AND $2::date
     GROUP BY COALESCE(s.kategori, 'Lainnya') ORDER BY total DESC`,
    p,
  );
  const topLayanan = await all<{ nama_layanan: string; qty: string; total: string }>(
    `SELECT ti.nama_layanan, SUM(ti.qty) AS qty, SUM(ti.subtotal) AS total
     FROM transaction_items ti
     JOIN transactions t ON t.id = ti.transaction_id
     WHERE (t.created_at AT TIME ZONE 'Asia/Jakarta')::date BETWEEN $1::date AND $2::date
     GROUP BY ti.nama_layanan ORDER BY qty DESC LIMIT 8`,
    p,
  );

  const METODE: Record<string, string> = { tunai: 'Tunai', transfer: 'Transfer', qris: 'QRIS' };
  const r = ringkas[0];
  const jmlTrx = r?.jml ?? 0;
  const lunas = Number(r?.lunas ?? 0);
  const belum = Number(r?.belum ?? 0);
  const omzet = Number(r?.omzet ?? 0);
  const diskon = Number(r?.diskon ?? 0);
  const rata = jmlTrx > 0 ? omzet / jmlTrx : 0;

  const lines: string[] = [];

  lines.push('Laporan Penjualan Maxi Laundry');
  lines.push(`Periode: ${tgl(dari, false)} s.d. ${tgl(sampai, false)}`);
  lines.push(`Dicetak pada: ${new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })}`);
  lines.push('');

  lines.push('RINGKASAN');
  lines.push(`Jumlah Transaksi,${jmlTrx}`);
  lines.push(`Omzet,${rp(omzet)}`);
  lines.push(`Pendapatan Lunas,${rp(lunas)}`);
  lines.push(`Belum Dibayar,${rp(belum)}`);
  lines.push(`Diskon,${rp(diskon)}`);
  lines.push(`Rata-rata / Transaksi,${rp(rata)}`);
  lines.push('');

  lines.push('REKAP PER HARI');
  lines.push('Tanggal,Transaksi,Lunas,Belum Bayar');
  for (const h of perHari) {
    lines.push(`${escCsv(tgl(h.tgl, false))},${escCsv(h.jml)},${escCsv(rp(h.lunas))},${escCsv(rp(h.belum))}`);
  }
  lines.push('');

  lines.push('PER METODE BAYAR');
  lines.push('Metode,Jumlah,Total');
  for (const m of perMetode) {
    lines.push(`${escCsv(METODE[m.metode_bayar] || m.metode_bayar)},${escCsv(m.jml)},${escCsv(rp(m.total))}`);
  }
  lines.push('');

  lines.push('PER KATEGORI');
  lines.push('Kategori,Qty,Total');
  for (const k of perKategori) {
    lines.push(`${escCsv(k.kategori)},${escCsv(k.qty)},${escCsv(rp(k.total))}`);
  }
  lines.push('');

  lines.push('LAYANAN TERLARIS');
  lines.push('Layanan,Qty,Total');
  for (const t of topLayanan) {
    lines.push(`${escCsv(t.nama_layanan)},${escCsv(t.qty)},${escCsv(rp(t.total))}`);
  }

  const csv = '\uFEFF' + lines.join('\r\n');

  return new NextResponse(csv, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="rekap-penjualan-${dari}_sampai_${sampai}.csv"`,
    },
  });
}

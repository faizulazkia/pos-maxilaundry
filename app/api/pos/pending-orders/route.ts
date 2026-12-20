import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { all } from '@/lib/db';

type OrderRow = {
  id: number;
  kode_order: string;
  nama: string;
  no_hp: string;
  alamat: string | null;
  catatan: string | null;
  service_id: number | null;
  nama_layanan: string | null;
  satuan: string | null;
  berat: string | null;
};

export async function GET() {
  const user = await getSession();
  if (!user) return NextResponse.json({ ok: false, pesan: 'Silakan login terlebih dahulu.' }, { status: 401 });
  if (user.role === 'editor') return NextResponse.json({ ok: false, pesan: 'Akses ditolak.' }, { status: 403 });

  const rows = await all<OrderRow>(
    `SELECT o.id, o.kode_order, o.nama, o.no_hp, o.alamat, o.catatan, o.berat,
            s.id AS service_id, s.nama AS nama_layanan, s.satuan
     FROM orders o
     LEFT JOIN services s ON s.id = o.layanan_id
     WHERE o.status = 'dikonfirmasi'
       AND NOT EXISTS (SELECT 1 FROM transactions t WHERE t.order_id = o.id)
     ORDER BY o.created_at ASC`,
  );

  return NextResponse.json({
    ok: true,
    orders: rows.map((o) => ({
      id: o.id,
      kode_order: o.kode_order,
      nama: o.nama,
      no_hp: o.no_hp,
      alamat: o.alamat,
      catatan: o.catatan,
      service_id: o.service_id,
      nama_layanan: o.nama_layanan,
      satuan: o.satuan,
      berat: o.berat,
    })),
  });
}

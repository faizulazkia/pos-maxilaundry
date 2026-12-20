import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { all, one, pool, val } from '@/lib/db';
import { kodeDenganPrefix, satuanDesimal } from '@/lib/format';

type Metode = 'tunai' | 'transfer' | 'qris';
type StatusBayar = 'lunas' | 'belum_bayar';

type CartEntry = { id?: unknown; qty?: unknown };

type Body = {
  nama_pelanggan?: unknown;
  no_hp?: unknown;
  catatan?: unknown;
  diskon?: unknown;
  ongkir?: unknown;
  metode_bayar?: unknown;
  status_bayar?: unknown;
  jumlah_bayar?: unknown;
  order_id?: unknown;
  cart?: unknown;
};

type LayananRow = { id: number; nama: string; satuan: string; harga: string };
type OrderRow = { id: number; kode_order: string; status: string };
type ItemBaru = {
  service_id: number;
  nama_layanan: string;
  satuan: string;
  harga: number;
  qty: number;
  subtotal: number;
};

type TrxRow = {
  id: number;
  kode_transaksi: string;
  nama_pelanggan: string;
  no_hp: string | null;
  total: string;
  metode_bayar: Metode;
  status_bayar: StatusBayar;
  kasir: string | null;
  created_at: string;
};

const METODE: Metode[] = ['tunai', 'transfer', 'qris'];

function bilangan(v: unknown): number {
  const n = typeof v === 'string' ? Number(v.replace(/[^0-9.\-]/g, '')) : Number(v);
  return Number.isFinite(n) ? n : 0;
}

function bulat(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function teks(v: unknown, panjang = 255): string {
  return String(v ?? '').trim().slice(0, panjang);
}

function metodeBayar(v: unknown): Metode {
  const s = String(v ?? '');
  return METODE.includes(s as Metode) ? (s as Metode) : 'tunai';
}

function tglParam(v: unknown): string | null {
  const s = String(v ?? '').trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null;
}

function prefixKode(): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: '2-digit',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const ambil = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  return `TRX${ambil('year')}${ambil('month')}${ambil('day')}`;
}

async function penjaga(): Promise<Response | null> {
  const user = await getSession();
  if (!user) return NextResponse.json({ ok: false, pesan: 'Silakan login terlebih dahulu.' }, { status: 401 });
  if (user.role === 'editor') return NextResponse.json({ ok: false, pesan: 'Akses ditolak.' }, { status: 403 });
  return null;
}

export async function GET(request: Request) {
  const tolak = await penjaga();
  if (tolak) return tolak;

  const url = new URL(request.url);
  const dari = tglParam(url.searchParams.get('dari'));
  const sampai = tglParam(url.searchParams.get('sampai'));
  const status = String(url.searchParams.get('status') ?? '');
  const metode = String(url.searchParams.get('metode') ?? '');
  const cari = String(url.searchParams.get('cari') ?? '').trim();
  const hal = Math.max(1, Math.floor(bilangan(url.searchParams.get('hal'))) || 1);

  const where: string[] = [];
  const params: unknown[] = [];
  if (dari) {
    params.push(dari);
    where.push(`(t.created_at AT TIME ZONE 'Asia/Jakarta')::date >= $${params.length}`);
  }
  if (sampai) {
    params.push(sampai);
    where.push(`(t.created_at AT TIME ZONE 'Asia/Jakarta')::date <= $${params.length}`);
  }
  if (status === 'lunas' || status === 'belum_bayar') {
    params.push(status);
    where.push(`t.status_bayar = $${params.length}`);
  }
  if (METODE.includes(metode as Metode)) {
    params.push(metode);
    where.push(`t.metode_bayar = $${params.length}`);
  }
  if (cari !== '') {
    const like = `%${cari}%`;
    params.push(like, like, like);
    const n = params.length;
    where.push(`(t.kode_transaksi LIKE $${n - 2} OR t.nama_pelanggan LIKE $${n - 1} OR t.no_hp LIKE $${n})`);
  }
  const sqlWhere = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const ringkas = await one<{ jml: number; lunas: string; belum: string }>(
    `SELECT COUNT(*)::int AS jml,
            COALESCE(SUM(CASE WHEN t.status_bayar = 'lunas' THEN t.total ELSE 0 END), 0) AS lunas,
            COALESCE(SUM(CASE WHEN t.status_bayar = 'belum_bayar' THEN t.total ELSE 0 END), 0) AS belum
     FROM transactions t ${sqlWhere}`,
    params,
  );

  const perHal = 20;
  const jumlah = ringkas?.jml ?? 0;
  const halaman = Math.max(1, Math.ceil(jumlah / perHal));
  const halamanAktif = Math.min(hal, halaman);
  const list = await all<TrxRow>(
    `SELECT t.id, t.kode_transaksi, t.nama_pelanggan, t.no_hp, t.total, t.metode_bayar,
            t.status_bayar, t.created_at, u.nama AS kasir
     FROM transactions t
     LEFT JOIN users u ON u.id = t.user_id
     ${sqlWhere}
     ORDER BY t.created_at DESC, t.id DESC
     LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
    [...params, perHal, (halamanAktif - 1) * perHal],
  );

  return NextResponse.json({
    ok: true,
    ringkas: {
      jml: jumlah,
      lunas: Number(ringkas?.lunas ?? 0),
      belum: Number(ringkas?.belum ?? 0),
    },
    halaman: halamanAktif,
    totalHalaman: halaman,
    list,
  });
}

export async function POST(request: Request) {
  const tolak = await penjaga();
  if (tolak) return tolak;
  const user = await getSession();

  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ ok: false, pesan: 'Data transaksi tidak valid.' }, { status: 400 });
  }

  const nama = teks(body.nama_pelanggan, 100);
  if (!nama) {
    return NextResponse.json({ ok: false, pesan: 'Nama pelanggan wajib diisi.' }, { status: 422 });
  }
  if (!Array.isArray(body.cart) || body.cart.length === 0) {
    return NextResponse.json({ ok: false, pesan: 'Tambahkan minimal satu layanan.' }, { status: 422 });
  }

  const items: ItemBaru[] = [];
  for (const masuk of body.cart) {
    if (typeof masuk !== 'object' || masuk === null) continue;
    const c = masuk as CartEntry;
    const sid = Number(c.id);
    let qty = bilangan(c.qty);
    if (!Number.isInteger(sid) || sid <= 0 || qty <= 0) continue;

    const svc = await one<LayananRow>(
      'SELECT id, nama, satuan, harga FROM services WHERE id = $1 AND is_active = TRUE',
      [sid],
    );
    if (!svc) continue;
    if (!satuanDesimal(svc.satuan)) qty = Math.round(qty);
    if (qty <= 0) continue;

    const harga = bulat(Number(svc.harga));
    items.push({
      service_id: svc.id,
      nama_layanan: svc.nama,
      satuan: svc.satuan,
      harga,
      qty,
      subtotal: bulat(harga * qty),
    });
  }
  if (items.length === 0) {
    return NextResponse.json({ ok: false, pesan: 'Layanan di keranjang tidak tersedia.' }, { status: 422 });
  }

  const subtotal = bulat(items.reduce((jumlah, it) => jumlah + it.subtotal, 0));
  let diskon = bulat(bilangan(body.diskon));
  if (diskon < 0) diskon = 0;
  if (diskon > subtotal) diskon = subtotal;
  let ongkir = bulat(bilangan(body.ongkir));
  if (ongkir < 0) ongkir = 0;
  const total = bulat(subtotal - diskon + ongkir);

  let jumlahBayar = bulat(bilangan(body.jumlah_bayar));
  if (jumlahBayar < 0) jumlahBayar = 0;
  const mintaLunas = String(body.status_bayar ?? 'lunas') === 'lunas';
  const statusBayar: StatusBayar = !mintaLunas || jumlahBayar < total ? 'belum_bayar' : 'lunas';
  if (statusBayar === 'belum_bayar') jumlahBayar = 0;
  const kembalian = statusBayar === 'lunas' ? bulat(Math.max(0, jumlahBayar - total)) : 0;

  let orderId = bilangan(body.order_id);
  if (!Number.isInteger(orderId) || orderId <= 0) orderId = 0;
  let orderLink: OrderRow | null = null;
  if (orderId > 0) {
    orderLink = await one<OrderRow>('SELECT id, kode_order, status FROM orders WHERE id = $1', [orderId]);
    if (!orderLink) {
      return NextResponse.json({ ok: false, pesan: 'Pesanan tidak ditemukan.' }, { status: 422 });
    }
    if (orderLink.status === 'dibatalkan') {
      return NextResponse.json(
        { ok: false, pesan: `Pesanan ${orderLink.kode_order} sudah dibatalkan.` },
        { status: 422 },
      );
    }
    const sudah = await val<number>('SELECT COUNT(*)::int FROM transactions WHERE order_id = $1', [orderId], 0);
    if (Number(sudah) > 0) {
      return NextResponse.json(
        { ok: false, pesan: `Pesanan ${orderLink.kode_order} sudah memiliki transaksi.` },
        { status: 422 },
      );
    }
  }

  const prefix = prefixKode();
  const client = await pool().connect();
  try {
    await client.query('BEGIN');
    const terakhir = await client.query<{ kode_transaksi: string }>(
      'SELECT kode_transaksi FROM transactions WHERE kode_transaksi LIKE $1 ORDER BY kode_transaksi DESC LIMIT 1',
      [`${prefix}-%`],
    );
    const kode = kodeDenganPrefix(prefix, terakhir.rows[0]?.kode_transaksi ?? null);

    const simpTrx = await client.query<{ id: number }>(
      `INSERT INTO transactions
       (kode_transaksi, nama_pelanggan, no_hp, catatan, subtotal, diskon, ongkir, total,
        metode_bayar, jumlah_bayar, kembalian, status_bayar, user_id, order_id, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, NOW())
       RETURNING id`,
      [
        kode,
        nama,
        teks(body.no_hp, 20) || null,
        teks(body.catatan) || null,
        subtotal,
        diskon,
        ongkir,
        total,
        metodeBayar(body.metode_bayar),
        jumlahBayar,
        kembalian,
        statusBayar,
        user?.uid ?? null,
        orderId > 0 ? orderId : null,
      ],
    );
    const trxId = simpTrx.rows[0].id;

    for (const it of items) {
      await client.query(
        `INSERT INTO transaction_items
         (transaction_id, service_id, nama_layanan, satuan, harga, qty, subtotal)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [trxId, it.service_id, it.nama_layanan, it.satuan, it.harga, it.qty, it.subtotal],
      );
    }

    if (orderId > 0 && orderLink) {
      await client.query("UPDATE orders SET status = 'selesai' WHERE id = $1", [orderId]);
      await client.query(
        `INSERT INTO order_status_history (order_id, user_id, status_ke, waktu, catatan)
         VALUES ($1, $2, 'selesai', NOW(), $3)`,
        [orderId, user?.uid ?? null, `Dibayar di kasir, nota ${kode}`.slice(0, 255)],
      );
    }

    await client.query('COMMIT');
    return NextResponse.json({
      ok: true,
      id: trxId,
      kode_transaksi: kode,
      pesan:
        `Transaksi ${kode} berhasil disimpan.` +
        (orderLink ? ` Pesanan ${orderLink.kode_order} ditandai selesai.` : ''),
    });
  } catch {
    try {
      await client.query('ROLLBACK');
    } catch {}
    return NextResponse.json({ ok: false, pesan: 'Gagal menyimpan transaksi.' }, { status: 500 });
  } finally {
    client.release();
  }
}

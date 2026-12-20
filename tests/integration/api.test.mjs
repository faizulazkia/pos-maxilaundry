// Pengujian integrasi API POS + PostgreSQL.
// Prasyarat: server aplikasi berjalan (BASE_URL, bawaan http://localhost:3000)
// dan DATABASE_URL menunjuk basis data uji yang sudah berisi db/schema.sql + db/seed.sql.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import pg from 'pg';
import { databaseUrl } from '../helpers/env.mjs';

const BASE = (process.env.BASE_URL || 'http://localhost:3000').replace(/\/$/, '');
const url = databaseUrl();
const db = new pg.Client({
  connectionString: url,
  ssl: /(localhost|127\.0\.0\.1|\[::1\])/.test(url) ? undefined : { rejectUnauthorized: false },
});

async function login(username, password, area = 'pos') {
  const res = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password, area }),
  });
  const body = await res.json().catch(() => ({}));
  const cookie = (res.headers.getSetCookie?.() ?? [])
    .map((c) => c.split(';')[0])
    .filter((c) => c.startsWith('ml_session='))
    .join('; ');
  return { status: res.status, body, cookie };
}

let ownerCookie = '';
let kasirCookie = '';
let trxId = 0;
let kodeTrx = '';

test('integrasi API POS dengan PostgreSQL', async (t) => {
  await db.connect();
  await t.test('TC-INT-01 login owner area POS berhasil dan mengembalikan cookie sesi', async () => {
    const r = await login('owner', 'admin123', 'pos');
    assert.equal(r.status, 200);
    assert.equal(r.body.ok, true);
    assert.equal(r.body.redirect, '/pos');
    assert.match(r.cookie, /^ml_session=/);
    ownerCookie = r.cookie;
  });

  await t.test('TC-INT-02 permintaan daftar transaksi tanpa sesi ditolak 401', async () => {
    const res = await fetch(`${BASE}/api/pos/transactions`);
    assert.equal(res.status, 401);
  });

  await t.test('TC-INT-03 sesi editor ditolak 403 pada API POS', async () => {
    const editor = await login('editor', 'admin123', 'admin');
    assert.equal(editor.status, 200);
    const res = await fetch(`${BASE}/api/pos/transactions`, { headers: { Cookie: editor.cookie } });
    assert.equal(res.status, 403);
  });

  await t.test('TC-INT-04 master layanan aktif dan tarif terbaca dari basis data', async () => {
    const { rows } = await db.query(
      "SELECT id, nama, harga::float8 AS harga FROM services WHERE id = ANY($1) AND is_active = TRUE ORDER BY id",
      [[1, 11]],
    );
    assert.equal(rows.length, 2);
    assert.equal(rows[0].nama, 'Cuci Setrika - Reguler 2 Hari');
    assert.equal(rows[0].harga, 7000);
    assert.equal(rows[1].nama, 'Sepatu Sneaker');
    assert.equal(rows[1].harga, 30000);
    const total = await db.query('SELECT COUNT(*)::int AS n FROM services WHERE is_active = TRUE');
    assert.equal(total.rows[0].n, 46);
  });

  await t.test('TC-INT-05 simpan transaksi: harga klien diabaikan dan item tersimpan utuh', async () => {
    const res = await fetch(`${BASE}/api/pos/transactions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: ownerCookie },
      body: JSON.stringify({
        nama_pelanggan: 'Uji Integrasi',
        catatan: 'pengujian integrasi',
        diskon: 0,
        ongkir: 0,
        metode_bayar: 'tunai',
        status_bayar: 'lunas',
        jumlah_bayar: 20000,
        cart: [{ id: 1, qty: 2, harga: 1, subtotal: 1 }],
        total: 1,
      }),
    });
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.ok, true);
    trxId = body.id;
    kodeTrx = body.kode_transaksi;
    assert.match(kodeTrx, /^TRX\d{6}-\d{4}$/);

    const trx = await db.query(
      'SELECT subtotal::float8 AS subtotal, total::float8 AS total, kembalian::float8 AS kembalian, status_bayar, metode_bayar FROM transactions WHERE id = $1',
      [trxId],
    );
    assert.equal(trx.rows[0].subtotal, 14000);
    assert.equal(trx.rows[0].total, 14000);
    assert.equal(trx.rows[0].kembalian, 6000);
    assert.equal(trx.rows[0].status_bayar, 'lunas');
    assert.equal(trx.rows[0].metode_bayar, 'tunai');

    const items = await db.query(
      'SELECT service_id, nama_layanan, harga::float8 AS harga, qty::float8 AS qty, subtotal::float8 AS subtotal FROM transaction_items WHERE transaction_id = $1',
      [trxId],
    );
    assert.equal(items.rows.length, 1);
    assert.deepEqual(items.rows[0], {
      service_id: 1,
      nama_layanan: 'Cuci Setrika - Reguler 2 Hari',
      harga: 7000,
      qty: 2,
      subtotal: 14000,
    });
  });

  await t.test('TC-INT-06 pelunasan: pembayaran kurang tetap belum bayar, pembayaran cukup menjadi lunas', async () => {
    const kurang = await fetch(`${BASE}/api/pos/transactions/${trxId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: ownerCookie },
      body: JSON.stringify({ status_bayar: 'lunas', metode_bayar: 'qris', jumlah_bayar: 5000 }),
    });
    const b1 = await kurang.json();
    assert.equal(kurang.status, 200);
    assert.equal(b1.status_bayar, 'belum_bayar');
    assert.equal(b1.jumlah_bayar, 0);
    assert.equal(b1.kembalian, 0);

    const cukup = await fetch(`${BASE}/api/pos/transactions/${trxId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: ownerCookie },
      body: JSON.stringify({ status_bayar: 'lunas', metode_bayar: 'qris', jumlah_bayar: 20000 }),
    });
    const b2 = await cukup.json();
    assert.equal(cukup.status, 200);
    assert.equal(b2.status_bayar, 'lunas');
    assert.equal(b2.metode_bayar, 'qris');
    assert.equal(b2.jumlah_bayar, 20000);
    assert.equal(b2.kembalian, 6000);

    const row = await db.query(
      'SELECT status_bayar, metode_bayar, jumlah_bayar::float8 AS jumlah_bayar, kembalian::float8 AS kembalian FROM transactions WHERE id = $1',
      [trxId],
    );
    assert.deepEqual(row.rows[0], { status_bayar: 'lunas', metode_bayar: 'qris', jumlah_bayar: 20000, kembalian: 6000 });
  });

  await t.test('TC-INT-07 hapus transaksi: kasir ditolak, owner berhasil, item terhapus berantai', async () => {
    const kasir = await login('kasir', 'admin123', 'pos');
    assert.equal(kasir.status, 200);
    kasirCookie = kasir.cookie;

    const tolak = await fetch(`${BASE}/api/pos/transactions/${trxId}`, {
      method: 'DELETE',
      headers: { Cookie: kasirCookie },
    });
    assert.equal(tolak.status, 403);
    const masih = await db.query('SELECT COUNT(*)::int AS n FROM transactions WHERE id = $1', [trxId]);
    assert.equal(masih.rows[0].n, 1);

    const hapus = await fetch(`${BASE}/api/pos/transactions/${trxId}`, {
      method: 'DELETE',
      headers: { Cookie: ownerCookie },
    });
    const body = await hapus.json();
    assert.equal(hapus.status, 200);
    assert.equal(body.ok, true);
    assert.match(body.pesan, new RegExp(kodeTrx));

    const trx = await db.query('SELECT COUNT(*)::int AS n FROM transactions WHERE id = $1', [trxId]);
    assert.equal(trx.rows[0].n, 0);
    const items = await db.query('SELECT COUNT(*)::int AS n FROM transaction_items WHERE transaction_id = $1', [trxId]);
    assert.equal(items.rows[0].n, 0);
    trxId = 0;
  });
});

after(async () => {
  // Bersihkan bila ada kegagalan sebelum skenario hapus selesai.
  if (trxId > 0 && ownerCookie) {
    await fetch(`${BASE}/api/pos/transactions/${trxId}`, {
      method: 'DELETE',
      headers: { Cookie: ownerCookie },
    }).catch(() => {});
  }
  await db.end().catch(() => {});
});

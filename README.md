# Maxi Laundry - Sistem Kasir (POS)

Salinan mandiri bagian **POS (Point of Sale)** dari proyek Capstone Maxi Laundry. Aplikasi ini hanya memuat halaman kasir, riwayat transaksi, detail transaksi, struk, laporan penjualan, serta API POS. Halaman situs promosi dan panel admin tidak disertakan.

## Deploy

- Aplikasi produksi: https://pos-maxilaundry.vercel.app
- Repositori: https://github.com/faizulazkia/pos-maxilaundry (publik)
- Basis data: Supabase, melalui environment variable `DATABASE_URL` di Vercel

## Teknologi

- Next.js 15.5 (App Router) + React 19 + TypeScript 5.9
- PostgreSQL (`pg`)
- Autentikasi sesi JWT (`jose`) + `bcryptjs`
- Bootstrap 5 (CDN) dan `public/pos/pos.css`

## Menjalankan

1. Pastikan PostgreSQL berjalan dan `DATABASE_URL` pada `.env.local` benar (bawaan: `postgresql://postgres@127.0.0.1:55432/maxilaundry`).
2. Bila basis data belum ada, jalankan `npm run db:setup` (memasang `db/schema.sql` dan `db/seed.sql`).
3. Jalankan server pengembangan:

   ```bash
   npm run dev
   ```

   Buka `http://localhost:3000` (otomatis diarahkan ke `/pos/login` atau `/pos`).

4. Akun bawaan:

   | Username | Password | Peran  | Akses              |
   |----------|----------|--------|--------------------|
   | owner    | (lihat db/seed.sql) | owner  | POS (semua fitur)  |
   | kasir    | (lihat db/seed.sql) | kasir  | POS (semua fitur)  |
   | editor   | (lihat db/seed.sql) | editor | Tidak dapat login di POS |

   > Akun di atas hanya untuk seed lokal. Ganti password bawaan sebelum aplikasi dipakai di produksi.

## Halaman

- `/pos` - Kasir: katalog layanan, keranjang, diskon, ongkir, metode bayar, pelunasan, antrean pesanan daring berstatus "dikonfirmasi".
- `/pos/riwayat` - Riwayat transaksi dengan pencarian kode dan filter tanggal/metode/status.
- `/pos/detail/[id]` - Detail transaksi dan pelunasan.
- `/pos/struk/[id]` - Struk yang dapat dicetak.
- `/pos/laporan` - Rekap harian/bulanan, total per metode bayar, dan layanan terlaris.

## API

- `POST /api/auth/login`, `GET /api/auth/logout`
- `GET/POST /api/pos/transactions`, `GET/PUT/DELETE /api/pos/transactions/[id]`
- `GET /api/pos/pending-orders`

Semua API POS mensyaratkan sesi dengan peran `owner` atau `kasir`.

## Struktur

```
app/          halaman POS, login POS, dan route API
components/   PosShell, LoginForm, BodyClass, komponen POS
lib/          koneksi basis data, sesi, format, pengaturan
db/           schema.sql dan seed.sql
public/       aset POS (css, logo, qris)
docs/         dokumentasi (lihat di bawah)
scripts/      setup-db.mjs
```

## Dokumentasi

- `docs/word/laporan_capstone_akhir.docx` - laporan Capstone akhir (BAB I-V dan lampiran).
- `docs/word/gambar-akhir/` - gambar, diagram, dan tangkapan layar laporan.
- `docs/sumber/` - referensi yang digunakan.
- `docs/data/test_results.json` - hasil pengujian.
- `docs/data/halaman_map.json` - peta nomor halaman daftar tabel/gambar laporan.

## Catatan

- Skema basis data tetap menggunakan skema penuh (termasuk tabel `orders`, `gallery`, `testimonials`, `inquiries`) agar kompatibel dengan basis data bersama; POS hanya membaca/menulis tabel `services`, `settings`, `users`, `orders`, `order_status_history`, `transactions`, dan `transaction_items`.
- Antrean pesanan daring di POS hanya menampilkan pesanan berstatus `dikonfirmasi` yang belum memiliki transaksi.
- Fitur ekspor/cetak rekap penjualan (KF-06) sudah diimplementasikan (`LaporanActions.tsx` dan `app/api/pos/laporan/export/route.ts`) dan TC-20 telah diuji ulang pada 22 Desember 2026 dengan hasil **Lulus** (`docs/data/test_results.json`).

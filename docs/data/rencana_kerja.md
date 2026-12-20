# Rencana dan Realisasi Kerja (Section 11.1)

Gantt chart memuat rencana dan realisasi setiap tahap. Setiap keterlambatan, penyebab, dan penyesuaian dilakukan oleh tim harus dijelaskan di sini.

## Tahapan Proyek Capstone

| Tahapan | Minggu | Section Progres Akhir | Luaran Wajib | Rencana | Realisasi | Keterlambatan & Penyebab | Penyesuaian |
|---------|--------|----------------------|--------------|---------|-----------|--------------------------|-------------|
| Tahap 2: Analisis dan Perancangan | 2–7 | Section 5, 6, 7, 8.1–8.3 | Dokumen analisis kebutuhan dan spesifikasi desain awal | Kunjungan mitra, wawancara, observasi, penyusunan Section 5–7 dan rancangan awal | Kunjungan dan wawancara 14 serta 28 Oktober 2026; Instrumen 1–4, BPMN as-is, dan lima kandidat masalah terdokumentasi di `laporan capstone project.docx` | Tidak tercatat pada berkas proyek | Ruang lingkup dibatasi pada kasir dan laporan; proses produksi cucian, panel admin, dan website promosi dikecualikan |
| Tahap 3: UTS | 8 | Presentasi hasil Section 5–7 dan rencana kerja sisa semester | Presentasi progres 50% | Presentasi hasil analisis dan perancangan | Belum tercatat pada berkas proyek | Belum tercatat | — |
| Tahap 4: Implementasi dan Pengujian | 9–14 | Section 8.4–8.7, 9.1–9.3 | Prototipe/produk versi beta yang siap didemokan | Implementasi basis data, modul POS, UI/UX, pengujian unit dan integrasi | Aplikasi POS terimplementasi; unit test dan integrasi test dijalankan; hasil uji tercatat 18 Desember 2026 (`docs/data/test_results.json`) | TC-20 (ekspor/cetak rekap) masih Tidak Lulus pada uji 18 Desember 2026 | Fitur ekspor/cetak ditambahkan melalui `LaporanActions.tsx` dan `app/api/pos/laporan/export/route.ts`; perlu uji ulang sebelum dinyatakan selesai |
| Tahap 5: Finalisasi dan Pelaporan | 15 | Section 9.4, 9.5, Section 10, Section 11, laporan | Produk final; draf laporan disetujui dosen pembimbing | Menyusun matriks keterlacakan, rencana kerja, kontribusi anggota, dan logbook | Matriks keterlacakan, rencana kerja, kontribusi anggota, dan kerangka logbook tersedia di `docs/data/` | Logbook bimbingan dan bukti kesepakatan mitra bertanda tangan belum lengkap | Melengkapi notulen kesepakatan ruang lingkup dan entri logbook dari catatan bimbingan aktual |
| Tahap 6: UAS | 16 | Presentasi final dan demonstrasi | Laporan final yang direvisi setelah ujian | Presentasi final, demonstrasi skenario UAT, revisi laporan | Belum dilaksanakan | — | — |

## Catatan Implementasi (berdasarkan kode yang tersedia)

| Item | Detail | Status |
|------|--------|--------|
| Teknologi | Next.js 15.5 (App Router), React 19, TypeScript 5.9, PostgreSQL (`pg`), JWT (`jose`) + `bcryptjs`, Bootstrap 5 (CDN) | Selesai |
| Halaman POS | `/pos` (kasir), `/pos/riwayat`, `/pos/laporan`, `/pos/detail/[id]`, `/pos/struk/[id]` | Selesai |
| API POS | `POST/GET /api/auth/login`, `GET /api/auth/logout`, `GET/POST /api/pos/transactions`, `GET/PUT/DELETE /api/pos/transactions/[id]`, `GET /api/pos/pending-orders`, `GET /api/pos/laporan/export` | Selesai |
| KF-06 (Ekspor/cetak rekap) | `LaporanActions.tsx` + `app/api/pos/laporan/export/route.ts` + print CSS | Diimplementasikan; belum diuji ulang (TC-20 masih Tidak Lulus pada uji 18 Desember 2026) |
| Pengujian | Unit test (`tests/unit/format.test.mjs`), Integrasi test (`tests/integration/api.test.mjs`), Hasil pengujian (`docs/data/test_results.json`) | Selesai |

**Catatan:** Gantt chart visual tersedia sebagai gambar `gantt.png` di `docs/word/gambar-akhir/`. Tabel di atas adalah rincian tekstual yang mendukung gambar tersebut. Baris yang bertanda "Belum tercatat" tidak diisi dengan perkiraan; isi dari catatan bimbingan dan jadwal UTS/UAS yang sebenarnya.

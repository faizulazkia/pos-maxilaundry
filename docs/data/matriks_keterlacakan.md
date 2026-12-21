# Matriks Keterlacakan (Section 10)

Dokumen ini membuktikan bahwa seluruh hasil proyek terhubung dari masalah (M) sampai hasil evaluasi, sehingga tidak ada fitur yang muncul tiba-tiba dan tidak ada masalah yang hilang di tengah jalan. Kode masalah mengikuti Instrumen 3 pada laporan `docs/word/laporan capstone project.docx` (Bagian I) dan penetapan pada Section 5 (Bagian M). Versi laporan: Bab S, Tabel S.1.

**Keterangan status:** Selesai / Sebagian / Belum  
**Sumber bukti:** `test_results.json`, `tests/integration/api.test.mjs`, `tests/unit/format.test.mjs`, kode sumber `app/` dan `components/`

| Kode Masalah | Aktivitas to-be (6.2) | KF / KNF (6.3) | Entitas Data (7.3) | UC / Halaman (8.2, 8.5) | Kasus Uji (8.7) | Hasil UAT (9.1) | Indikator Tercapai? (9.2) |
|--------------|----------------------|----------------|--------------------|------------------------|-----------------|-----------------|---------------------------|
| M-01 | Kasir menginput transaksi sekali ke aplikasi; tarif dan total dihitung sistem; metode pembayaran tercatat | KF-01, KF-02, KF-07, KNF-01, KNF-04 | Users, Services, Transactions, Transaction_items | UC-02; Halaman Kasir (`/pos`) | TC-08, TC-09, TC-10, TC-11 | Belum diuji | Belum dinilai |
| M-01 | Kasir menampilkan rekap harian dan bulanan; sistem memisahkan total per metode pembayaran | KF-03, KF-04, KF-05, KF-06, KF-12, KNF-02 | Transactions, Transaction_items | UC-06; Halaman Laporan (`/pos/laporan`) | TC-15, TC-20 | Belum diuji | Belum dinilai |
| M-01 | Pelunasan transaksi belum bayar | KF-02, KF-09, KNF-01 | Transactions | UC-03; Halaman Detail (`/pos/detail/[id]`) | TC-12, TC-19 | Belum diuji | Belum dinilai |
| M-01 | Pencarian dan filter riwayat transaksi | KF-10, KF-11 | Transactions, Users | UC-05; Halaman Riwayat (`/pos/riwayat`) | TC-16 | Belum diuji | Belum dinilai |
| M-01 | Hapus transaksi (khusus pemilik) | KF-13, KNF-05 | Transactions | UC-07; API `DELETE /api/pos/transactions/[id]` | TC-13, TC-18 | Belum diuji | Belum dinilai |
| M-01 | Autentikasi dan hak akses kasir serta pemilik pada POS | KF-11, KNF-05 | Users | UC-01; Halaman Login (`/pos/login`) | TC-02, TC-04, TC-05, TC-06 | Belum diuji | Belum dinilai |
| M-01 | Antrean pesanan daring berstatus dikonfirmasi diambil kasir sebagai transaksi (turunan pencatatan transaksi) | KF-01 (turunan) | Orders, Transactions | UC-08; Halaman Kasir | TC-17, TC-18 | Belum diuji | Belum dinilai |
| M-02 | Kasir mencatat status pembayaran (lunas / belum bayar) dan melakukan pelunasan | KF-02, KF-09, KNF-01 | Transactions | UC-03; Halaman Detail (`/pos/detail/[id]`) | TC-11, TC-12 | Belum diuji | Belum dinilai |
| M-03 | Sistem menghitung tarif dan total otomatis dari data tarif | KF-07, KNF-04 | Services, Transactions, Transaction_items | UC-02; Halaman Kasir (`/pos`) | TC-08, TC-09 | Belum diuji | Belum dinilai |
| M-04 | Sistem menerbitkan nomor transaksi unik dan struk yang dapat dicetak | KF-09 | Transactions | UC-04, UC-02; Halaman Struk (`/pos/struk/[id]`) | TC-08, TC-19 | Belum diuji | Belum dinilai |
| M-05 | Pemilik membuka laporan penjualan per layanan dan per metode pembayaran | KF-03, KF-05, KF-06, KF-12 | Transactions, Transaction_items, Services | UC-06; Halaman Laporan (`/pos/laporan`) | TC-15, TC-20 | Belum diuji | Belum dinilai |

## Catatan Tambahan

1. Kelima masalah berstatus Diselesaikan (M-01 s.d. M-05) dan seluruh KF Wajib (KF-01, KF-02, KF-03, KF-04, KF-05, KF-07, KF-09, dan KF-12) muncul pada matriks.
2. **KF-08 (Kelola layanan & tarif) dan TC-14** adalah fitur panel admin, **di luar scope POS** sesuai batasan pada Section 5.3. Fitur ini tidak diimplementasikan dalam salinan POS ini dan tidak dimasukkan ke dalam matriks. Perubahan tarif dilakukan pada basis data melalui `db/seed.sql`, bukan melalui antarmuka aplikasi.
3. **TC-01, TC-03, dan TC-07** menguji panel admin (`/admin`, `area=admin`) yang berada di luar scope POS, sehingga tidak dipakai sebagai bukti pengujian. Pembuktian autentikasi dan hak akses POS menggunakan TC-02, TC-04, TC-05, dan TC-06.
4. **TC-17 (antrean pesanan daring)** tetap berada di dalam ruang lingkup POS sebagai turunan KF-01/M-01: kasir mengambil pesanan berstatus `dikonfirmasi` menjadi transaksi. Tahap konfirmasi pesanan dilakukan di luar aplikasi POS.
5. **KF-06 (ekspor/cetak rekap penjualan)** sudah diimplementasikan dengan `LaporanActions.tsx` dan `app/api/pos/laporan/export/route.ts`, tetapi TC-20 pada `test_results.json` (18 Desember 2026) masih berstatus **Tidak Lulus**. Sesuai panduan, hasil dilaporkan apa adanya sampai tersedia bukti uji ulang.
6. **Aktor** di seluruh matriks ditulis **Kasir** dan **Pemilik**, sama dengan lane BPMN to-be dan aktor use case. Pegawai pada Bagian K laporan merujuk ke kasir.
7. **Hasil UAT dan indikator** ditulis `Belum diuji` dan `Belum dinilai` sesuai kondisi pada Section 9. Baseline dan target indikator berada pada Tabel M.4 di `docs/word/laporan capstone project.docx` (Section 5.3), diturunkan dari jawaban mitra pada pertanyaan 34 dan bukti Progres 1.
8. Tidak ada sel kosong pada matriks. Seluruh fitur aplikasi memiliki kode masalah, baik langsung maupun sebagai turunan KF-01/M-01.

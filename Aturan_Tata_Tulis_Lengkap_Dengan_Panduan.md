# Pedoman & Aturan Tata Tulis Karya Ilmiah (Berbasis Multilevel List, Field SEQ, & Times New Roman)

Dokumen ini memuat 14 aturan baku pemformatan dokumen Microsoft Word yang telah disesuaikan dengan struktur *template* bersih terbaru—mencakup pemisahan *style* `Paragraf` dan `Normal`, penggunaan *Multilevel List* (Level 1 tersembunyi dimulai dari BAB I), kode *field* `SEQ` dan `TOC`, *style* khusus tabel (`Table Head` & `Table Body`), serta panduan langkah demi langkah cara menerapkannya di Microsoft Word.

---

## 1. Penyeragaman Font Times New Roman Secara Menyeluruh
**Aturan:**  
Seluruh elemen isi dokumen wajib menggunakan font **Times New Roman** tanpa terkecuali—meliputi definisi dasar dokumen (`docDefaults`), gaya *Normal*, *Paragraf*, *Heading 1–4*, *Caption*, *Table Head*, *Table Body*, nomor halaman pada *header/footer*, *TOC 1–3*, *Table of Figures*, Daftar Pustaka, hingga elemen di dalam objek *Equation*.

**Cara Menerapkan di Microsoft Word:**
1. Buka panel **Styles** (`Ctrl + Alt + Shift + S`), lalu klik ikon **Manage Styles** (ikon huruf A dengan tanda centang di bagian bawah panel).
2. Buka tab **Set Defaults**, ubah **Font** menjadi **Times New Roman**, pilih opsi **New documents based on this template** (atau *Only in this document*), lalu klik **OK**.
3. Pastikan setiap *style* kustom maupun bawaan (*Heading 1–4*, *Caption*, *TOC 1–3*, *Table of Figures*) juga menggunakan **Times New Roman** dengan mengklik kanan pada nama *style* > **Modify...** > ubah font menjadi **Times New Roman**.
4. Untuk nomor halaman, masuk ke mode edit *Header/Footer* (klik ganda area atas/bawah halaman), blok angka halaman, lalu pastikan font pada tab **Home** adalah **Times New Roman**.

---

## 2. Margin Kertas & Tata Letak Halaman
**Aturan:**  
Ukuran kertas **A4** dengan batas tepi (*margin*): kiri **4 cm**, kanan **3 cm**, atas **3 cm**, dan bawah **3 cm**.

**Cara Menerapkan di Microsoft Word:**
1. Buka tab **Layout** > klik **Size** > pilih **A4 (21 cm x 29,7 cm)**.
2. Masih di tab **Layout**, klik **Margins** > pilih **Custom Margins...**.
3. Isi **Top**: `3 cm`, **Bottom**: `3 cm`, **Left**: `4 cm`, dan **Right**: `3 cm`.
4. Pada bagian *Apply to*, pilih **Whole document**, lalu klik **OK**.

---

## 3. Pemisahan Style `Paragraf` (Alinea Tubuh) dan Style `Normal`
**Aturan:**  
- **Style `Paragraf`:** Digunakan khusus untuk seluruh teks alinea tubuh pada bagian Kata Pengantar, bab, subbab, dan sub-subbab. Format: font **Times New Roman 12 pt**, spasi **2,0** (*Double*), rata kanan-kiri (*Justify*), *spacing before/after* **0 pt**, dan *first line indent* **1 cm**.
- **Style `Normal`:** Digunakan sebagai gaya dasar elemen non-alinea tubuh. Format: identik dengan style `Paragraf` (**Times New Roman 12 pt**, spasi **2,0**, rata kanan-kiri, *spacing before/after* **0 pt**), tetapi memiliki *first line indent* **0 cm** (tanpa indentasi baris pertama).

**Cara Menerapkan di Microsoft Word:**
1. **Mengatur Style `Normal`:**
   - Klik kanan style **Normal** di galeri *Styles* > pilih **Modify...**.
   - Atur font **Times New Roman**, ukuran **12**, perataan **Justify**, lalu klik **Format** (pojok kiri bawah) > **Paragraph...**.
   - Pada bagian *Indentation*, isi **Left**: `0 cm`, **Right**: `0 cm`, dan **Special**: `(none)`.
   - Pada bagian *Spacing*, isi **Before**: `0 pt`, **After**: `0 pt`, dan **Line spacing**: **Double** (`2.0`), lalu klik **OK**.
2. **Membuat Style `Paragraf`:**
   - Buka panel **Styles** (`Ctrl + Alt + Shift + S`) > klik tombol **New Style** (ikon huruf A dengan tanda `+` di pojok kiri bawah).
   - Beri nama **`Paragraf`**, atur **Style based on**: `Normal`.
   - Klik **Format** > **Paragraph...**, ubah bagian *Indentation* > **Special** menjadi **First line** sebesar **`1 cm`**, lalu klik **OK**.
   - Terapkan style `Paragraf` ini pada setiap paragraf uraian isi bab, subbab, dan sub-subbab.

---

## 4. Reset Indentasi untuk Seluruh Elemen Non-Alinea Tubuh
**Aturan:**  
Setiap paragraf di luar alinea tubuh wajib memiliki *first line indent* **0 cm**, termasuk judul bab/bagian, subjudul, *caption*, keterangan sumber, daftar isi, daftar tabel, daftar gambar, daftar lampiran, sel tabel, rumus, dan Daftar Pustaka.

**Cara Menerapkan di Microsoft Word:**
1. Karena style dasar **Normal** sudah disetel ke *first line indent* **0 cm**, seluruh style turunannya akan otomatis mewarisi indentasi **0 cm**.
2. Jika ada paragraf non-alinea yang masih menjorok ke dalam, blok paragraf tersebut, buka **Home** > klik panah kecil di sudut kanan bawah grup **Paragraph**, lalu ubah **Special** menjadi **(none)** dan **Left** menjadi **`0 cm`**.

---

## 5. Daftar Pustaka (Hanging Indent & Spasi 1,5)
**Aturan:**  
Memakai *hanging indent* (*left indent* **1 cm**, *first line indent* **-1 cm** / minus 1 cm), spasi **1,5**, *spacing before/after* **0 pt**, font **Times New Roman 12 pt**, rata kanan-kiri (*justify*), dan disusun urut alfabet.

**Cara Menerapkan di Microsoft Word:**
1. Blok seluruh entri referensi pada halaman **DAFTAR PUSTAKA**.
2. Buka dialog **Paragraph** (tab **Home** > ikon panah kecil di grup *Paragraph*).
3. Pada bagian *Indentation*: isi **Left**: `0 cm`, lalu pada **Special** pilih **Hanging** dan isi **By**: **`1 cm`** (pengaturan ini otomatis menghasilkan *left indent* 1 cm dan *first line* minus 1 cm).
4. Pada bagian *Spacing*: isi **Before**: `0 pt`, **After**: `0 pt`, dan **Line spacing**: **1.5 lines**.
5. Untuk mengurutkan otomatis sesuai abjad, blok daftar referensi tersebut, lalu klik tab **Home** > tombol **Sort (A-Z)** > pilih **Paragraphs** dan **Ascending** > **OK**.

---

## 6. Judul Bab & Bagian Utama (Heading 1) serta Penghitung Bab SEQ
**Aturan:**  
- Seluruh judul utama (**KATA PENGANTAR**, **DAFTAR ISI**, **DAFTAR TABEL**, **DAFTAR GAMBAR**, **LAMPIRAN**, **BAB I** hingga **BAB V**, serta **DAFTAR PUSTAKA**) memakai gaya **Heading 1**, huruf kapital semua (*All Caps*), rata tengah (*Center*), *bold*, ukuran **14 pt**, berwarna hitam (`#000000`), font **Times New Roman**, *first line indent* **0 cm**, dan selalu diawali halaman baru (*Section Break Next Page* / *Page Break*).
- Kode penghitung bab tersembunyi (*Hidden*) **`{ SEQ bab \* ARABIC }`** **hanya disisipkan di akhir teks judul BAB I sampai BAB V saja**, dan **tidak boleh disisipkan** pada judul bagian lain (**KATA PENGANTAR**, **DAFTAR ISI**, **DAFTAR TABEL**, **DAFTAR GAMBAR**, **LAMPIRAN**, atau **DAFTAR PUSTAKA**) agar urutan nomor bab dimulai persis dari angka `1` pada BAB I.

**Cara Menerapkan di Microsoft Word:**
1. **Format Style `Heading 1`:** Klik kanan **Heading 1** > **Modify...** > atur font **Times New Roman**, ukuran **14**, **Bold**, warna **Automatic/Hitam**, perataan **Center**, dan *first line indent* **0 cm**.
2. **Sisipkan Penghitung Bab di BAB I–BAB V:**
   - Letakkan kursor tepat di ujung teks judul **BAB I** (tanpa spasi berlebih atau langsung setelah huruf terakhir).
   - Tekan **`Ctrl + F9`** untuk memunculkan kurung kurawal field `{ }`, lalu ketik di dalamnya:
     ```text
     { SEQ bab \* ARABIC }
     ```
   - Blok seluruh kode field tersebut, tekan **`Ctrl + D`** (buka jendela *Font*), centang kotak **Hidden**, lalu klik **OK**.
   - Ulangi langkah ini pada judul **BAB II**, **BAB III**, **BAB IV**, dan **BAB V**. Jangan menyisipkannya pada KATA PENGANTAR, DAFTAR ISI, DAFTAR TABEL, DAFTAR GAMBAR, LAMPIRAN, maupun DAFTAR PUSTAKA.

---

## 7. Penomoran SubBab (Heading 2) dan Sub-SubBab (Heading 3) dengan Multilevel List
**Aturan:**  
- **Heading 2** (*SubBab 1, SubBab 2, SubBab 3*) dan **Heading 3** (*Sub-SubBab 1, Sub-SubBab 2, Sub-SubBab 3*) wajib diatur langsung pada definisi gayanya (*Modify Style*) dengan font **Times New Roman 12 pt**, **bold**, berwarna hitam (`#000000`), dan *first line indent* **0 cm**.
- Penomoran menggunakan fitur **Multilevel List** yang ditautkan ke *Heading 1–3*, di mana angka **Level 1 (Heading 1) disembunyikan (*Hidden*)** dan nilai awalnya **di-set mulai dari `1` tepat pada BAB I** (serta dinonaktifkan pada bagian awal dan Daftar Pustaka), sehingga nomor subbab otomatis tampil sebagai `1.1`, `1.1.1`, `2.1`, `2.1.1`, dst.

**Cara Menerapkan di Microsoft Word:**
1. **Atur Tampilan Style `Heading 2` dan `Heading 3`:**
   - Klik kanan **Heading 2** > **Modify...** > atur font **Times New Roman**, ukuran **12**, **Bold**, warna **Hitam**, perataan **Left**, dan *first line indent* **0 cm**. Lakukan hal yang sama untuk **Heading 3** (dan **Heading 4** jika dipakai).
2. **Konfigurasi Multilevel List:**
   - Letakkan kursor pada judul **BAB I**, buka tab **Home** > klik **Multilevel List** > pilih **Define New Multilevel List...**.
   - Klik tombol **More >>** di pojok kiri bawah agar seluruh opsi tampil:
     - **Level 1:** Tautkan *Link level to style* ke **Heading 1**. Klik tombol **Font...**, centang **Hidden** > **OK**. Ubah *Follow number with* menjadi **Nothing**, dan isi *Aligned at* / *Text indent at* menjadi **`0 cm`**.
     - **Level 2:** Tautkan *Link level to style* ke **Heading 2**. Pada kotak *Enter formatting for number*, pastikan formatnya berisikan level 1 dan level 2 dipisah titik (`1.1`). Atur *Follow number with* menjadi **Space** (atau *Tab character*), dan *Aligned at* / *Text indent at* menjadi **`0 cm`**.
     - **Level 3:** Tautkan *Link level to style* ke **Heading 3**. Pastikan format nomornya berisikan level 1, 2, dan 3 dipisah titik (`1.1.1`). Atur *Follow number with* menjadi **Space**, dan *Aligned at* / *Text indent at* menjadi **`0 cm`**.
   - Klik **OK**.
3. **Reset Awal Nomor di BAB I & Matikan di Bagian Awal/Akhir:**
   - Pada bagian **KATA PENGANTAR** hingga **LAMPIRAN** serta **DAFTAR PUSTAKA**, letakkan kursor di judul masing-masing lalu klik tombol **Numbering** di tab *Home* untuk menonaktifkan nomor pada bagian tersebut.
   - Pada judul **BAB I**, klik kanan di awal baris > pilih **Set Numbering Value...** > pilih **Start new list** dan isi **Set value to: `1`** > klik **OK**.

---

## 8. Style Khusus Tabel (`Table Head` & `Table Body`) serta Tata Letak Tabel
**Aturan:**  
- Posisi tabel rata tengah (*Center*) terhadap halaman.
- **Style `Table Head`:** Digunakan untuk baris tajuk/judul kolom tabel. Format: font **Times New Roman 10 pt**, **bold**, perataan rata tengah (**Center**), spasi **1,0** (atau menyesuaikan kepadatan tabel), dan *first line indent* **0 cm**.
- **Style `Table Body`:** Digunakan untuk seluruh sel isi tabel. Format: font **Times New Roman 10 pt**, reguler (tidak bold), perataan rata kiri (**Left**), spasi **1,0**, dan *first line indent* **0 cm**.

**Cara Menerapkan di Microsoft Word:**
1. **Membuat Style `Table Head`:**
   - Buka panel **Styles** (`Ctrl + Alt + Shift + S`) > klik **New Style**.
   - Beri nama **`Table Head`**, *Style based on*: `Normal`.
   - Atur font **Times New Roman**, ukuran **10**, **Bold**, warna **Hitam**, perataan **Center**.
   - Klik **Format** > **Paragraph...**, pastikan *Indentation* **Special**: `(none)` (`0 cm`), *Spacing Before/After*: `0 pt`, dan *Line spacing*: **Single** (`1.0`). Klik **OK**.
2. **Membuat Style `Table Body`:**
   - Klik **New Style**, beri nama **`Table Body`**, *Style based on*: `Normal`.
   - Atur font **Times New Roman**, ukuran **10**, reguler (non-bold), warna **Hitam**, perataan **Left**.
   - Klik **Format** > **Paragraph...**, pastikan *Indentation* **Special**: `(none)` (`0 cm`), *Spacing Before/After*: `0 pt`, dan *Line spacing*: **Single** (`1.0`). Klik **OK**.
3. **Penerapan pada Tabel:**
   - Klik tanda tambah (`+`) di pojok kiri atas tabel untuk menyeleksi seluruh tabel, buka tab **Layout** (*Table Tools*) > **Properties** > pilih **Alignment: Center** > **OK**.
   - Blok baris pertama tabel (tajuk kolom) lalu klik style **`Table Head`**. Blok baris-baris isi tabel di bawahnya lalu klik style **`Table Body`**.

---

## 9. Caption Tabel & Gambar Berbasis Field SEQ
**Aturan:**  
- Gaya **Caption** menggunakan font **Times New Roman 12 pt** (atau standar pedoman), reguler, berwarna hitam (`#000000`), rata tengah (*Center*), dan *first line indent* **0 cm**.
- Judul tabel diletakkan **di atas tabel**, sedangkan judul gambar diletakkan **di bawah gambar**.
- Penomoran wajib menggunakan kode *field* `SEQ` asli (bukan teks angka manual) yang menggabungkan nomor bab terakhir dan nomor urut item yang ter-reset per bab:
  - **Tabel:** `Tabel { SEQ bab \c }.{ SEQ Tabel \s 1 }`
  - **Gambar:** `Gambar { SEQ bab \c }.{ SEQ Gambar \s 1 }`

**Cara Menerapkan di Microsoft Word:**
1. Klik kanan style **Caption** di panel *Styles* > **Modify...** > ubah font menjadi **Times New Roman**, ukuran **12**, non-italic, warna **Hitam**, perataan **Center**, dan *first line indent* **0 cm**.
2. **Untuk Judul Tabel (di atas tabel):**
   - Ketik kata `Tabel ` (dengan spasi), tekan **`Ctrl + F9`** lalu ketik `SEQ bab \c`, ketik tanda titik `.`, tekan **`Ctrl + F9`** lagi lalu ketik `SEQ Tabel \s 1`, diikuti tanda titik dan judul tabel.
   - Terapkan style **Caption** pada baris tersebut.
3. **Untuk Judul Gambar (di bawah gambar):**
   - Ketik kata `Gambar ` (dengan spasi), tekan **`Ctrl + F9`** lalu ketik `SEQ bab \c`, ketik tanda titik `.`, tekan **`Ctrl + F9`** lagi lalu ketik `SEQ Gambar \s 1`, diikuti tanda titik dan judul gambar.
   - Terapkan style **Caption** pada baris tersebut.
4. *(Tips)* Blok salah satu baris *caption* yang sudah jadi, lalu simpan ke **Insert** > **Quick Parts** > **AutoText** > **Save Selection to AutoText Gallery** agar dapat disisipkan sekali klik pada tabel/gambar berikutnya.

---

## 10. Daftar Isi Otomatis (`TOC`)
**Aturan:**  
Memakai kode *field* **`{ TOC \o "1-3" \h \z \u }`** agar seluruh judul utama *Heading 1* (KATA PENGANTAR hingga DAFTAR PUSTAKA) dan subbab *Heading 2–3* tampil otomatis. Gaya **TOC 1**, **TOC 2**, dan **TOC 3** wajib diatur dengan font **Times New Roman 12 pt**, spasi **2,0**, dan *first line indent* **0 cm**.

**Cara Menerapkan di Microsoft Word:**
1. Letakkan kursor di bawah judul **DAFTAR ISI**, tekan **`Ctrl + F9`**, lalu ketik:
   ```text
   { TOC \o "1-3" \h \z \u }
   ```
2. Tekan **`F9`** untuk memunculkan daftar isi.
3. Buka panel **Styles** (`Ctrl + Alt + Shift + S`), cari gaya **TOC 1**, **TOC 2**, dan **TOC 3**.
4. Klik kanan masing-masing style tersebut > **Modify...** > ubah font menjadi **Times New Roman**, ukuran **12**, warna **Hitam**, spasi **Double (`2.0`)**, serta *Indentation* **Special**: `(none)` (`0 cm`).

---

## 11. Daftar Tabel & Daftar Gambar Otomatis
**Aturan:**  
Memakai kode *field* **`{ TOC \h \z \c "Tabel" }`** pada halaman Daftar Tabel dan **`{ TOC \h \z \c "Gambar" }`** pada halaman Daftar Gambar. Gaya **Table of Figures** wajib diatur dengan font **Times New Roman 12 pt**, spasi **2,0**, dan *first line indent* **0 cm**. Pengenal *field* `SEQ` harus persis `Tabel` dan `Gambar` (peka huruf besar-kecil) agar tidak muncul pesan *"No table of figures entries found"*.

**Cara Menerapkan di Microsoft Word:**
1. Pada halaman **DAFTAR TABEL**, tekan **`Ctrl + F9`** lalu ketik:
   ```text
   { TOC \h \z \c "Tabel" }
   ```
2. Pada halaman **DAFTAR GAMBAR**, tekan **`Ctrl + F9`** lalu ketik:
   ```text
   { TOC \h \z \c "Gambar" }
   ```
3. Tekan **`F9`** pada masing-masing field untuk menarik seluruh daftar tabel dan gambar.
4. Buka panel **Styles**, klik kanan gaya **Table of Figures** > **Modify...** > atur font **Times New Roman**, ukuran **12**, warna **Hitam**, spasi **Double (`2.0`)**, dan *first line indent* **`0 cm`**.

---

## 12. Penomoran Halaman (Romawi Kecil & Angka Latin Berbeda Halaman Pertama)
**Aturan:**  
- **Bagian Awal (KATA PENGANTAR hingga LAMPIRAN):** Memakai angka Romawi kecil (`i, ii, iii, ...`) di posisi **tengah bawah** (*Footer Center*), font **Times New Roman 12 pt**.
- **Bagian Isi (BAB I hingga DAFTAR PUSTAKA):** Memakai angka Latin (`1, 2, 3, ...`) dimulai ulang dari angka `1` pada BAB I. Halaman pertama setiap bab/bagian diletakkan di **tengah bawah** (*Different First Page*), sedangkan halaman kedua dan seterusnya diletakkan di **kanan atas** (*Header Right*), seluruhnya berfont **Times New Roman 12 pt**.

**Cara Menerapkan di Microsoft Word:**
1. **Pisahkan Section Awal dan Section Isi:**
   - Di akhir halaman **LAMPIRAN**, sisipkan **Layout** > **Breaks** > **Next Page** untuk memulai **BAB I** pada *Section* baru.
   - Setiap pergantian bab berikutnya (**BAB II** hingga **DAFTAR PUSTAKA**), gunakan pula **Layout** > **Breaks** > **Next Page** agar pengaturan *Different First Page* berlaku di setiap awal bab.
2. **Atur Bagian Awal (Section 1):**
   - Klik ganda area *Footer* pada halaman **KATA PENGANTAR** > buka tab **Header & Footer** > klik **Page Number** > **Bottom of Page** > **Plain Number 2 (Center)**.
   - Klik **Page Number** > **Format Page Numbers...** > pilih *Number format*: **`i, ii, iii, ...`** dan *Start at*: **`i`**. Ubah font angka menjadi **Times New Roman 12 pt**.
3. **Atur Bagian Isi (Section 2 dst.):**
   - Klik ganda area *Header/Footer* pada halaman pertama **BAB I**. Pada tab **Header & Footer**, matikan tombol **Link to Previous** (baik di *Header* maupun *Footer*) agar tidak merusak penomoran Romawi di bagian awal.
   - Centang kotak **Different First Page**.
   - Klik **Page Number** > **Format Page Numbers...** > pilih *Number format*: **`1, 2, 3, ...`** dan pilih **Start at: `1`**.
   - Pada halaman pertama bab (*First Page Footer*), sisipkan nomor halaman di **tengah bawah** (*Bottom of Page > Plain Number 2*) dengan font **Times New Roman 12 pt**.
   - Pada halaman kedua bab (*Header*), sisipkan nomor halaman di **kanan atas** (*Top of Page > Plain Number 3*) dengan font **Times New Roman 12 pt**.
   - Untuk **BAB II** hingga **DAFTAR PUSTAKA**, pastikan *Page Number Format* diatur ke **Continue from previous section** dan **Different First Page** tetap aktif.

---

## 13. Penulisan Rumus Matematis (Equation Word)
**Aturan:**  
Rumus wajib dibuat menggunakan objek **Equation Word (OMML)** asli (bukan teks biasa atau gambar tempelan), menggunakan font **Times New Roman**, dan diposisikan rata tengah (*Center*) dengan *first line indent* **0 cm**.

**Cara Menerapkan di Microsoft Word:**
1. Letakkan kursor pada baris baru yang bersih dengan *first line indent* **0 cm** (misalnya menggunakan style `Normal`).
2. Tekan **`Alt + =`** (atau buka tab **Insert** > klik **Equation**) untuk memunculkan kotak rumus OMML.
3. Ketikkan persamaan matematis menggunakan struktur simbol di tab **Equation** (seperti *Fraction*, *Script*, *Radical*, atau *Integral*).
4. Untuk mengubah font di dalam persamaan menjadi **Times New Roman**, klik tanda panah kecil di sisi kanan kotak *Equation* > pastikan opsi **Professional** aktif, lalu blok isi rumus dan pilih **Times New Roman** pada tab **Home** (atau gunakan mode *Normal Text* di tab *Equation* untuk variabel teks).

---

## 14. Pembaruan Otomatis Seluruh Field Dokumen
**Aturan:**  
Setiap kali menambah, menghapus, atau memindahkan bab, subbab, tabel, gambar, atau halaman, seluruh kode *field* (`SEQ`, `TOC`, dan nomor halaman) wajib diperbarui sebelum dokumen disimpan atau dicetak.

**Cara Menerapkan di Microsoft Word:**
1. Tekan **`Ctrl + A`** pada keyboard untuk memblok seluruh isi dokumen.
2. Tekan tombol **`F9`** (atau **`Fn + F9`** pada beberapa laptop).
3. Jika muncul kotak dialog konfirmasi *Update Table of Contents* atau *Update Table of Figures*, pilih **Update entire table** lalu klik **OK**.
4. Pastikan ikon **`¶` (Show/Hide)** di tab **Home** dalam keadaan nonaktif sebelum mencetak atau mengekspor ke PDF agar kode penghitung bab tersembunyi `{ SEQ bab \* ARABIC }` dan nomor Level 1 *Multilevel List* tidak tampil di dokumen akhir.

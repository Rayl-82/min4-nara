# Catatan Bug & Troubleshooting — Tema Blogger MIN 4 Nagan Raya

Dokumen ini mencatat bug dan perilaku khas Blogger yang benar-benar terjadi saat pengembangan tema ini, beserta akar masalah dan solusinya, supaya tidak terulang di update berikutnya.

---

## 1. Section `main` menjadi `no-items section` dan `Blog1` hilang setelah Restore XML

**Gejala**
- Setelah upload/restore `dist/theme.xml` (`v1.0.2`), bagian **Berita & Pengumuman Terbaru** (beserta seluruh isi halaman `/p/...` dan artikel) hilang.
- Di HTML live muncul:
  ```html
  <div class='main-section no-items section' id='main' name='Konten Utama'></div>
  <div class='no-items section' id='footer' name='Footer'></div>
  ```
- Padahal di **Blogger → Tema → Edit HTML**, widget `Blog1` masih ada dan tertulis `visible='true'`, serta di bagian bawah halaman `_WidgetManager._RegisterWidget(...)` masih mendaftarkan `Blog1` dan widget lainnya.

**Penyebab**
- Desync/korup cache registry Tata Letak di server Blogger saat melakukan **Pulihkan (Restore)** tema kustom baru di atas tema yang sudah punya banyak widget lama (bukan karena CSS `display: none`).
- `showaddelement='false'` pada section yang sedang bermasalah juga mempersempit pemulihan otomatis oleh Blogger.

**Solusi**
1. Di `src/theme.xml`, gunakan `showaddelement='true'` pada `<b:section id='main'>` (`v1.0.3`).
2. Di dashboard Blogger, reset registry widget:
   - Terapkan sementara salah satu **tema bawaan Blogger** (mis. *Simple* atau *Contempo*). Postingan & halaman `/p/...` tetap aman.
   - Setelah itu, **Tema → ▾ → Pulihkan → pilih `dist/theme.xml`** terbaru.
   - Hard refresh browser (`Ctrl+Shift+R`).

**Status:** Teratasi di `v1.0.3` (terverifikasi live: `Blog1` aktif, `no-items` hilang).

**Pencegahan**
- Jangan pernah menyentuh/mengganti `id='Blog1'` atau menghapus `<b:section id='main'>`.
- Sebelum upload versi besar, selalu backup tema aktif dulu.
- Kalau `no-items section` muncul lagi setelah restore padahal `visible='true'`, langsung lakukan reset via tema bawaan Blogger di atas.

---

## 2. Error `<!--Can't find substitution for tag [post.snippet]-->` (ringkasan berita kosong)

**Gejala**
- Kartu berita di beranda tampil tanpa ringkasan teks.
- Di HTML sumber ditemukan komentar:
  ```html
  <p class='post-snippet'><!--Can't find substitution for tag [post.snippet]--></p>
  ```

**Penyebab**
- Tema menggunakan `b:layoutsVersion='3'` dan `b:defaultwidgetversion='2'`, tetapi markup masih memakai tag lama `<data:post.snippet/>` yang tidak valid di Blogger widget v2.

**Solusi**
- Ganti dengan ekspresi Blogger v2 di `src/theme.xml`:
  ```xml
  <b:eval expr='data:post.snippets.long snippet { length: 140, links: false, linebreaks: false }'/>
  ```

**Status:** Teratasi di `v1.0.3` (terverifikasi live: 0 error substitusi).

---

## 3. Widget bawaan tema lama muncul berantakan + logo Blogger raksasa di footer

**Gejala**
- Setelah upload tema baru, muncul spanduk lama (`Header1`), daftar `Halaman` (`PageList1`), `Profile1`, `BlogSearch1`, `BlogArchive1`, `FeaturedPost1` di atas footer, dan logo "B" Blogger raksasa + *"Diberdayakan oleh Blogger"* (`Attribution1`) di footer.
- Ikon SVG bawaan Blogger ikut membesar.

**Penyebab**
- Saat **Pulihkan** tema XML ke blog yang sudah ada, Blogger tetap mempertahankan widget lama dari tema sebelumnya dan memindahkannya ke section yang tersedia (`main` / `footer`).
- Karena tema memakai `b:css='false'` agar CSS bawaan Blogger tidak merusak desain, ukuran SVG default Blogger tidak dimuat sehingga ikon mentah jadi besar.

**Solusi**
- Tambahkan CSS penyembunyi untuk semua widget sisa (kecuali `Blog1`) di `<b:skin>` (`src/theme.xml`) dan `src/assets/style.css`, dengan scope `body:not(#layout)` supaya tetap terlihat dan bisa dihapus manual di **Blogger → Tata Letak**.
- Set `showaddelement='false'` pada `<b:section id='footer'>`.
- **Jangan** menambahkan `#Blog1`, `#main`, `.widget.Blog`, atau `.section-head` ke daftar `display: none`.

**Status:** Teratasi sejak `v1.0.1`.

---

## 4. Bug kecil XML & HTML yang sudah dicegah di `build.js`

- **Tag `<script>` self-closing** (`<script src='...'/>`) → bisa gagal dimuat browser. Wajib `<script defer='defer' src='...' type='text/javascript'></script>`.
- **Double-escape entity** (`&amp;copy;`) → tampil literal `&copy;`. Gunakan `&#169;` di XML.
- **Ampersand mentah `&` di komentar/teks XML** → gagal parse XML. Gunakan `dan` atau `&amp;`.
- **Marker build tertinggal** (`<!-- BUILD:CSS -->`, `<!-- BUILD:JS -->`, `__LOGO_URL__`, `__ASSETS_URL__`) → wajib selalu upload **`dist/theme.xml`**, **bukan** `src/theme.xml` dan **bukan** `dist/theme.dev.xml`.
- Validasi otomatis sudah ditambahkan di `build.js`.

---

## 5. Bug tampilan yang sempat terjadi

- **Dua search bar muncul di desktop:** `.nav-search { display: flex }` menimpa `.mobile-search { display: none }` karena spesifisitas sama. Diperbaiki dengan selector `.main-nav .mobile-search` dan `.main-nav .mobile-cta`.
- **Garis gelap tipis di bawah navbar saat overlay di atas carousel:** `background: linear-gradient(...)` di `.site-header` menyisakan batas tegas. Dipindahkan ke `.slide-scrim`, sementara `.site-header` dibuat `background: transparent; border-bottom: 0;`.
- **Foto `carousel1.jpeg` terdeteksi portrait (`720×1280`):** sebenarnya landscape karena metadata EXIF orientation. Ditambahkan `image-orientation: from-image;` pada `.slide-img`.
- **Slug halaman `Kerjasama`:** URL asli di Blogger adalah `/p/download.html`, bukan `/p/kerjasama.html`.
- **3 postingan paling baru tanpa judul:** di HTML live `<h3 class='post-title'>` kosong karena judul postingan belum diisi di editor Blogger (bukan bug tema).

---

## Checklist Cepat Setiap Rilis Tema

1. Edit file di `src/` (jangan sentuh `original-template/`).
2. Naikkan `tag` di `config.json` (mis. `v1.0.4`) setiap kali CSS/JS/gambar berubah agar tidak nyangkut cache jsDelivr.
3. Jalankan `npm run build` dan `npm run build:dev`, pastikan XML valid.
4. Commit, buat tag Git yang sama dengan `config.json`, lalu push `main` + tag ke GitHub.
5. Pastikan URL jsDelivr aset mengembalikan `200 OK`.
6. Kalau ada perubahan di `src/theme.xml`, upload **`dist/theme.xml`** ke **Blogger → Tema → ▾ → Pulihkan**.
7. Hard refresh browser (`Ctrl+Shift+R`) dan cek:
   - Beranda menampilkan carousel + **Berita & Pengumuman Terbaru** (`Blog1` bukan `no-items`).
   - Ringkasan berita tampil (tidak ada `Can't find substitution`).
   - Tidak ada widget sisa atau logo Blogger di atas/di dalam footer.

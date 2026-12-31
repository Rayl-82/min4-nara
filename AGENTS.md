# AGENTS.md — Tema Blogger MIN 4 Nagan Raya

Panduan lengkap untuk developer maupun AI agent agar dapat melanjutkan pengembangan tema **MIN 4 Nagan Raya** secara konsisten tanpa merusak template Blogger maupun desain yang sudah disepakati klien.

---

## 1. Ringkasan Proyek

- **Website live:** `https://www.min4naganraya.sch.id/` (asal: `min4naganrayaaceh.blogspot.com`)
- **Platform:** Google Blogger (`b:layoutsVersion='3'`, `b:defaultwidgetversion='2'`, `b:css='false'`)
- **Repository GitHub (public):** `https://github.com/Rayl-82/min4-nara.git` (branch `main`)
- **Distribusi aset (CSS, JS, gambar):** jsDelivr CDN berbasis Git tag:
  ```text
  https://cdn.jsdelivr.net/gh/Rayl-82/min4-nara@<tag>/src/assets/...
  ```
- **Tag rilis terakhir di `config.json`:** `v1.0.8` (redesign preview Berita Terbaru di beranda + aksen SVG custom)
- **Tanpa bundler / dependensi:** murni HTML/XML, CSS, Vanilla JS, dan Node.js built-in (`build.js`, `scripts/preview.js`). Jangan menambah React/Vite/Tailwind/npm dependencies kecuali diminta.

---

## 2. Aturan Wajib (Hard Rules)

1. **JANGAN pernah mengubah atau menghapus folder `original-template/`** (backup template Blogger lama; sudah di-ignore Git).
2. **JANGAN pernah meng-commit `dist/` atau `original-template/`.**
3. **File yang di-upload ke Blogger SELALU `dist/theme.xml`**, **bukan** `src/theme.xml` (masih berisi placeholder) dan **bukan** `dist/theme.dev.xml` (masih memakai path relatif lokal).
4. **JANGAN pernah menyembunyikan atau mengganti ID `Blog1` / `<b:section id='main'>`.** Jangan masukkan `#Blog1`, `#main`, `.widget.Blog`, atau `.section-head` ke aturan `display: none`.
5. **Selalu naikkan `tag` di `config.json`** (mis. `v1.0.5`) setiap kali mengubah file di `src/assets/` agar tidak nyangkut cache jsDelivr, lalu buat Git tag yang persis sama.
6. **Sinkronkan `src/theme.xml` dan `src/preview.html`** setiap kali mengubah navbar, hero carousel, atau footer.
7. **Isi halaman `/p/...` tidak disimpan di XML tema.** XML tema adalah bingkai; isi halaman dikelola di **Blogger → Halaman** (dan arsip HTML siap copy-paste disimpan di `pages/`).
8. **Jangan mengarang data resmi sekolah** (NPSN, NSM, akreditasi, nama kepala madrasah, sejarah, visi/misi, nomor telepon). Gunakan placeholder jelas `[Isi ...]` jika belum diberikan.
9. **Jangan gunakan hidden text / SEO spam** (`display: none`, font `0px`, warna menyatu background) untuk kata kunci SEO.
10. **Bahasa komunikasi dengan user & copy website:** Bahasa Indonesia.

---

## 3. Struktur Folder

```text
min4-nara/
├── src/
│   ├── theme.xml              # Sumber utama template Blogger XML (punya marker build)
│   ├── preview.html           # Preview lokal beranda (sinkron dengan src/theme.xml)
│   ├── preview-profil.html    # Preview lokal halaman Profil
│   ├── preview-berita.html    # Preview lokal daftar Berita (live JSONP feed)
│   ├── preview-berita-detail.html # Preview lokal detail Berita (live JSONP feed)
│   └── assets/                # Semua aset yang di-load Blogger lewat jsDelivr
│       ├── style.css          # Design system, layout, komponen .post-body
│       ├── main.js            # Header scroll, drawer, dropdown, carousel, search, loader
│       └── images/
│           ├── logo.png       # Logo resmi PNG transparan (1254x1254)
│           └── carousel/      # carousel1.jpeg .. carousel8.jpeg
├── pages/
│   ├── profil.html            # Snippet HTML murni untuk copy-paste ke Blogger -> Halaman -> Profil
│   └── berita.html            # Snippet mount <div id="berita-root"> untuk Blogger -> Halaman -> Berita
├── scripts/
│   └── preview.js             # Server statis lokal (http://localhost:5173/)
├── build.js                   # Ganti marker build + validasi XML -> dist/theme.xml
├── config.json                # { owner, repo, tag } untuk URL CDN jsDelivr
├── package.json               # scripts: build, build:dev, preview
├── dist/                      # (ignored git) theme.xml (prod) & theme.dev.xml (dev)
├── original-template/         # (ignored git) backup XML lama — JANGAN DIUBAH
├── README.md                  # Panduan ringkas repo
├── TROUBLESHOOTING.md         # Log bug nyata Blogger & solusinya (WAJIB DIBACA saat debug)
└── AGENTS.md                  # Dokumen handoff ini
```

> Catatan: `description` di `package.json` masih teks lama (Outfit/putih); tidak memengaruhi build.

---

## 4. Sistem Desain (Design System)

### Tema & Palet Warna (Light Theme)
| Nama | Hex | Token CSS | Penggunaan |
| --- | --- | --- | --- |
| Giok Hitam | `#08251E` | `--giok-hitam` | Teks utama, judul, kotak visi, background footer |
| Giok | `#16836A` | `--giok` | Tautan, aksen utama, active tab di navbar putih |
| Kunyit | `#FFC21C` | `--kunyit` | CTA utama, active tab di navbar carousel, dot & arrow carousel, judul footer |
| Kapur | `#F5FAF8` | `--kapur` | Latar belakang utama halaman |
| Putih | `#FFFFFF` | `--surface` | Permukaan kartu posting, single-post, dropdown, input |

Turunan pendukung yang ada di `style.css`: `--giok-deep: #116653`, `--giok-tint: #E4F1EC`, `--kunyit-hover: #FFD04D`, `--ink-muted: #3A554E`, `--line`, `--line-strong`.

### Tipografi
- **Headlines (`h1`–`h4`, `.brand-title`):** `Bricolage Grotesque` (weights 500, 600, 700, 800), `line-height: 1.15`, `text-wrap: balance`.
- **Body, menu, buttons:** `Atkinson Hyperlegible` (weights 400, 700), `16px`, `line-height: 1.65`, `text-wrap: pretty`.
- **Monospace:** hanya untuk blok `code`/`pre` di dalam artikel.
- **Angka & tanggal:** `font-variant-numeric: tabular-nums` (`.num`, `time`, `.data-table`).

### Geometri, Ikon & Gerak
- **Outer / inner radius rule:** `--r-card-inner = calc(var(--r-card) - var(--p-card))` (dan pola sama untuk dropdown & search input).
- **Ikon:** inline SVG seragam (`viewBox="0 0 24 24"`, `fill="none"`, `stroke="currentColor"`, `stroke-width="1.75"`, `stroke-linecap="round"`, `stroke-linejoin="round"`). Pengecualian disengaja: chevron panah carousel (`stroke-width="2.5"`).
- **Animasi:** halus dengan `--ease: cubic-bezier(0.22, 1, 0.36, 1)` dan wajib menghormati `@media (prefers-reduced-motion: reduce)`.
- **Loading state:** skeleton shimmer untuk thumbnail posting (`.post-thumb.is-loading`) dan tabel JSON (`.data-skeleton`), spinner submit pada form pencarian.

### 20 Prinsip Desain yang Diterapkan
1. Delete filler badges (tanpa badge *"Website Resmi"* atau angka `01–04`)
2. Drop redundant labels
3. Unitalicize random words
4. Mono only where needed
5. Use a design system (CSS custom properties konsisten)
6. Show the actual product (foto asli madrasah di carousel)
7. Enlarge the main feature (hero carousel lega `clamp(500px, 78vh, 720px)`)
8. Group with spacing
9. Make headlines specific
10. Emphasize the CTA (tombol Kunyit `#FFC21C`)
11. Add an accent colour (Kunyit)
12. Keep icons consistent
13. Remove embellishments (tanpa glow, kotak arrow, kotak active tab)
14. Inner radius = outer − padding
15. Improve text contrast
16. Wrap headlines properly (`balance` / `pretty`)
17. Align by eye, not pixels
18. Use tabular nums
19. Add loading states
20. Animate useful feedback

---

## 5. Spesifikasi UI & Konten yang Sudah Disepakati Klien

### Navbar (`.site-header`)
- **Di Beranda (sebelum scroll):** benar-benar `background: transparent; border-bottom: 0;` menyatu di atas foto carousel. Gradasi gelap atas ada di `.slide-scrim` (jangan taruh gradient di `.site-header` karena memunculkan garis tipis).
- **Saat di-scroll (`> 40px`) atau di halaman non-beranda:** lepas menjadi navbar terang solid (`rgba(245, 250, 248, 0.95)` + blur + border tipis).
- **Logo:** `src/assets/images/logo.png` (bukan kotak `M4`), diikuti `MIN 4 Nagan Raya` + subtitle `Madrasah Ibtidaiyah Negeri` (subtitle disembunyikan di `<= 1120px`).
- **Urutan menu (jangan diubah tanpa persetujuan klien):**
  1. **Beranda** → `/` *(wajib ada kata "Beranda", kata klien klik logo saja tidak cukup)*
  2. **Tentang** (dropdown):
     - Profil Sekolah → `/p/profil.html`
     - Struktur Organisasi → `/p/struktur-organisasi.html`
  3. **Akademik** (dropdown):
     - Program Akademik → `/p/akademik.html`
     - Prestasi → `/p/prestasi.html`
     - Ekstrakurikuler → `/p/ekstrakurikuler.html`
     - Kerjasama → **`/p/download.html`** *(PERHATIAN: slug asli di Blogger adalah `download.html`, bukan `kerjasama.html`)*
  4. **Berita** → `/p/berita.html`
  5. **Galeri** → `/p/galeri.html`
- **Aksi kanan:** tepat **1** search bar (`/search?q=...`) dan tombol CTA **Kontak** (`#kontak`).
  - *Bug yang pernah terjadi:* `.main-nav .mobile-search` dan `.main-nav .mobile-cta` harus tetap spesifik supaya tidak tampil ganda di desktop.
- **Active & hover tab:** **tanpa kotak background opacity**.
  - Saat navbar menyatu di atas carousel: teks **kuning (`--kunyit`)**.
  - Saat navbar putih/scrolled/halaman lain: teks **hijau (`--giok`)**.
- **Breakpoint mobile drawer:** `max-width: 960px` (JS `min-width: 961px`).

### Hero Carousel (`#heroCarousel`)
- **8 foto asli** di `src/assets/images/carousel/carousel1.jpeg` s.d. `carousel8.jpeg` (urut nama).
- `carousel1.jpeg` memiliki metadata EXIF orientation (tampil landscape foto dewan guru) — wajib pertahankan `image-orientation: from-image;` pada `.slide-img`.
- `object-position` disesuaikan per foto lewat kelas `.slide-pos-1` s.d. `.slide-pos-8`.
- Slide 1 memakai `fetchpriority='high'`, slide 2–8 memakai `loading='lazy'`.
- **Tulisan statis** (tidak ikut berganti saat slide bergeser), posisi vertikal tengah (`align-items: center`, `padding-top: 120px; padding-bottom: 64px;`):
  - Headline: `Madrasah Ibtidaiyah` / `Negeri 4 Nagan Raya`
  - Subline: `Madrasah Lebih baik, Lebih Baik Madrasah`
  - CTA: `Kenali Sekolah` (`/p/profil.html`) & `Berita Terbaru` (`/p/berita.html`)
- **Tanpa counter `01 / 04`.**
- **Dot indikator:** rounded diamond kuning polos **tanpa glow/outline** (`9px`, `gap: 4px`, otomatis mengikuti jumlah `.carousel-slide`).
- **Arrow kiri/kanan:** chevron bulat kuning **tanpa kotak/background**, muncul saat hover/focus di desktop (dan selalu terlihat halus di `@media (hover: none)`).
- **Row Quick Links** di bawah hero sudah **dihapus** atas permintaan klien — jangan ditambahkan kembali.

### Footer (`#kontak`)
- Background `--giok-hitam` (`#08251E`).
- Brand: logo PNG (`44×44px`) sejajar vertikal dengan judul **`MIN 4 Nagan Raya`** (warna `--kunyit`, **tanpa** teks *"Madrasah Ibtidaiyah Negeri"*).
- Deskripsi (sekalian untuk SEO natural di beranda):
  `Informasi, Berita, Kegiatan, Prestasi, dan Dokumentasi MIN 4 Nagan Raya.`
- Kolom Kontak **hanya 3 item** (tanpa nomor telepon dan jam masuk):
  1. Alamat: `Jl. Nasional Jeuram–Beutong, Keude Neulop, Seunagan Timur, Nagan Raya`
  2. Email: `min4naganrayaaceh@gmail.com` (`mailto:`)
  3. Kode Pos: `Kode Pos 23671` (ikon mailbox SVG)
- Kolom Tautan: Profil Sekolah, Struktur Organisasi, Program Akademik, Prestasi, Ekstrakurikuler, Kerjasama (`/p/download.html`).
- Footer bottom: `&#169; <span id='year'>2026</span> MIN 4 Nagan Raya` & `Situs resmi madrasah`.

### Komponen Halaman Statis (`.post-body`)
Reusable CSS sudah tersedia di `src/assets/style.css` (mulai `v1.0.4`):
- `.page-lead`, `.info-section`, `.info-table-wrap` / `.info-table`, `.visi-box`, `.misi-list`, `.pillar-grid` / `.pillar-card`, `.page-actions` (`.btn-cta` / `.btn-secondary`), `.draft-note`.
- Saat membuat snippet baru di `pages/*.html`: gunakan **HTML murni tanpa `<!DOCTYPE>`, `<script>`, inline `<svg>`, atau inline `style=""`** supaya aman saat dibuka di mode Tampilan Menulis Blogger.

---

## 6. Mekanisme Build & Gotcha Blogger

### Marker di `src/theme.xml` (diisi oleh `build.js`)
- `<!-- BUILD:CSS -->` → `<link href='.../style.css' rel='stylesheet'/>`
- `<!-- BUILD:JS -->` → `<script defer='defer' src='.../main.js' type='text/javascript'></script>`
- `__LOGO_URL__` → URL `logo.png`
- `__ASSETS_URL__` → base URL `assets` (dev) atau CDN `src/assets` (prod)

### Validasi Otomatis di `build.js`
Build gagal jika:
- Marker `BUILD:*`, `__LOGO_URL__`, atau `__ASSETS_URL__` belum terganti.
- Ada `<script .../>` self-closing.
- Ada entity HTML ter-double-escape (mis. `&amp;copy;`).
- Ada `&` mentah di luar XML entity (termasuk di dalam komentar XML!).
- `<b:skin>`, `Blog1`, `<b:section>`, atau namespace XML wajib hilang.
- Ukuran output melebihi `2.000.000` byte.

### Ringkasan Gotcha Blogger (detail lengkap ada di `TROUBLESHOOTING.md`)
- **Widget `Blog1` snippet v2:** wajib pakai `<b:eval expr='data:post.snippets.long snippet { length: 140, links: false, linebreaks: false }'/>`, **bukan** `<data:post.snippet/>`.
- **Widget sisa tema lama:** disembunyikan dengan `body:not(#layout)` di `<b:skin>` dan `style.css` agar tetap terlihat di menu **Tata Letak**.
- **Bug `no-items section` setelah Restore:** jika `#main` tiba-tiba kosong padahal `Blog1` `visible='true'`, reset registry dengan menerapkan sementara tema bawaan Blogger (*Simple*/*Contempo*), lalu Restore kembali `dist/theme.xml`.

---

## 7. Alur Kerja Rilis & Verifikasi

```powershell
# 1. Preview lokal
npm run preview   # http://localhost:5173/ dan /preview-profil.html

# 2. Cek sintaks JS
node --check build.js
node --check src/assets/main.js

# 3. Setelah ubah src/assets/*, naikkan "tag" di config.json (mis. v1.0.5)

# 4. Build & validasi XML
npm run build
npm run build:dev
[xml]$prod = Get-Content -Raw -Encoding UTF8 dist/theme.xml
[xml]$dev  = Get-Content -Raw -Encoding UTF8 dist/theme.dev.xml

# 5. Commit, buat tag yang sama dengan config.json, lalu push
git add <file-yang-diubah>
git commit -m "Deskripsi singkat (v1.0.5)"
git tag -a v1.0.5 -m "Release v1.0.5"
git push origin main v1.0.5
```

Setelah push:
1. Cek URL jsDelivr aset yang berubah mengembalikan `200 OK`.
2. **Beri tahu user secara eksplisit** setiap kali ada perubahan XML atau tag baru agar user upload ulang **`dist/theme.xml`** ke **Blogger → Tema → ▾ → Pulihkan**.
3. Setelah upload, verifikasi live site (hard refresh `Ctrl+Shift+R`):
   - `Blog1` tampil (bukan `no-items section`).
   - Tidak ada error `Can't find substitution`.
   - Tidak ada widget sisa atau logo Blogger di footer.

---

## 8. Status Halaman & Catatan Pekerjaan Tertunda

### Status Live `min4naganraya.sch.id` (terakhir dicek 2026-12-31)
- **Beranda (`/`):** berjalan normal di `v1.0.3` (user perlu upload `dist/theme.xml` `v1.0.4` untuk memuat CSS halaman Profil terbaru).
- **3 postingan paling baru** di Blogger memiliki judul kosong (`<h3 class='post-title'>` kosong) — perlu diisi langsung di menu **Postingan** Blogger.

| Halaman | URL | Status Konten |
| --- | --- | --- |
| Beranda | `/` | Aktif (carousel 8 foto + `Blog1`) |
| Profil | `/p/profil.html` | Draft siap di `pages/profil.html` — tinggal isi `[...]` & paste ke Blogger |
| Struktur Organisasi | `/p/struktur-organisasi.html` | Ada isi di Blogger (gambar bagan) |
| Galeri | `/p/galeri.html` | Ada isi di Blogger (`~12 KB` foto) |
| Kerjasama | `/p/download.html` | Ada isi di Blogger (`~3 KB` berita BIAS 2026) |
| Akademik | `/p/akademik.html` | Kosong di Blogger |
| Prestasi | `/p/prestasi.html` | Kosong di Blogger |
| Ekstrakurikuler | `/p/ekstrakurikuler.html` | Kosong di Blogger |
| Berita | `/p/berita.html` | Otomatis load JSON feed Blogger (`main.js`): 1 featured card (3 kolom) + grid 3 kolom + detail berita (`Kembali ke Berita`, `Salin tautan`, `Berita Lainnya`) |

### Perubahan Lokal Belum Di-commit
- Tidak ada (sinkron di `v1.0.8`).

### Ide Langkah Selanjutnya (Prioritas)
1. Upload `dist/theme.xml` (`v1.0.8`) ke Blogger → Tema → ▾ → Pulihkan, paste `pages/profil.html` ke Halaman `Profil` (lengkapi `[...]`), dan paste `pages/berita.html` ke Halaman `Berita` *(opsional, karena `main.js` juga auto-mount di `/p/berita.html`)*.
2. Isi judul 4 postingan terbaru yang masih kosong di menu **Postingan** Blogger.
3. Buat template HTML siap paste di `pages/` untuk `akademik.html`, `prestasi.html`, `ekstrakurikuler.html`, dan rapikan tampilan `struktur-organisasi.html` / `galeri.html` / `download.html` jika diperlukan.
4. *(Opsional)* Kompres `logo.png` (`438 KB`) dan foto carousel besar (mis. `carousel5.jpeg`, `576 KB`) ke WebP/ukuran optimal agar muat halaman lebih cepat.

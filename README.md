# MIN 4 Nagan Raya — Tema Blogger

Navbar hijau (`#14532d`), background utama putih, font **Outfit**.
Satu file XML hasil build di-upload ke Blogger; CSS & JS dipisah saat develop.

## Struktur
```
original-template/   backup template lama (jangan diubah)
src/
  preview.html       preview lokal untuk Live Server
  theme.xml          kerangka Blogger + <b:skin> + widget Blog1
  assets/style.css   seluruh tampilan
  assets/main.js     menu, dropdown, utilitas nilai
build.js             gabungkan XML + URL aset → dist/theme.xml
config.json          owner / repo / tag GitHub untuk jsDelivr
scripts/preview.js   server statis lokal (opsional)
dist/                hasil build (upload file theme.xml dari sini)
```

## Alur kerja
1. **Preview lokal**: buka `src/` di VS Code → *Go Live* (Live Server), atau jalankan `npm run preview` lalu buka `http://localhost:5173`.
2. **Edit tampilan**: ubah `src/assets/style.css` dan `src/assets/main.js`; preview auto-reload.
3. **Build**: isi `owner`, `repo`, `tag` di `config.json`, lalu `npm run build` → `dist/theme.xml`.
4. **Upload ke Blogger**: Blogger → **Tema** → **Cadangkan/Pulihkan** → **Pulihkan** → pilih `dist/theme.xml`.
   Disarankan coba dulu di blog tes/private sebelum ke blog utama.

## Catatan
- Halaman statis (`/p/profil.html`, `/p/akademik.html`, dll.) tetap dikelola dari **Halaman Blogger**, jadi tautan di navbar langsung mengarah ke sana. Kalau slug berbeda, sesuaikan di `src/theme.xml` dan `src/preview.html`.
- Aset di `src/assets/` harus di-push ke GitHub dengan tag yang sama dengan `config.json` agar jsDelivr bisa memuatnya.
- Ukuran maksimal tema Blogger: 2.000.000 byte (build.js mengecek otomatis).
- Daftar bug/quirk Blogger yang pernah terjadi dan solusinya ada di `TROUBLESHOOTING.md`.

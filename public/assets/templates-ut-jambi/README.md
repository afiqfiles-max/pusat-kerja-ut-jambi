# Template Generik UT Jambi

> **Template generik UT Jambi berbasis GSM — BUKAN template resmi UT Pusat.**
> Dibuat 14 Desember 2026 untuk Pusat Kerja UT Jambi karena template/font resmi
> belum terisi (audit PRD/DESIGN 14 Desember 2026). Ganti semua teks
> `[dalam kurung]` sebelum dipakai. Bila UT Pusat/UT Jambi menerbitkan template
> resmi, template resmi itu yang dipakai dan folder ini ditandai superseded.

## Isi

| Folder | File | Format |
|---|---|---|
| `desain-poster/` | `poster-a4.html`, `poster-feed-1080x1350.svg` | HTML print A4; SVG 1080×1350 |
| `sertifikat/` | `sertifikat-a4-landscape.html` | HTML print A4 landscape |
| `laporan/` | `laporan-kegiatan.html`, `laporan-kegiatan.md` | HTML print A4; Markdown |
| `presentasi/` | `presentasi.html` | Slide HTML 16:9, cetak PDF 1 slide/halaman |
| `font/` | Red Hat Display WOFF2 + TTF variable + `OFL.txt` + `fonts.css` | Lihat lisensi di bawah |
| `shared/` | `ut-jambi.css`, `logo-universitas-terbuka.png` | Token warna + logo live |
| `preview/` | PNG halaman pertama tiap template | Render WeasyPrint, bukan screenshot browser |

Buka `index.html` untuk daftar tautan. PPTX tidak dibuat: `python-pptx` tidak
terpasang di VM; slide HTML dipilih sesuai brief. Konversi ke PPTX bisa
menyusul bila Afiq minta.

## Warna dan logo

- Biru UT `#034694`, Kuning UT `#FFDE00` — GSM terverifikasi (DESIGN.md dan
  audit 14 Desember 2026; token sama dengan `public/assets/ut-jambi-colors.css`).
- Tint/shade netral di `shared/ut-jambi.css` hanya untuk layout, bukan warna
  identitas baru.
- Logo: salinan persis file live `public/assets/logo-universitas-terbuka.png`
  (1667×1667, verdict Afiq 14 Desember 2026), tanpa recolor/distorsi.
  SHA-256 `89c460469f89e5bcd83e306941a50ab7078c63bfde0f9477dd61c3b1359e87f7`.
- Tidak ada karakter/model, nama pejabat, alamat, atau kontak yang dikarang;
  semuanya placeholder.

## Font: Red Hat Display (OFL 1.1)

- Lisensi: SIL Open Font License 1.1, teks penuh di `font/OFL.txt`
  (Copyright 2024 The Red Hat Project Authors). Boleh dipakai, disalin, dan
  didistribusikan bersama template selama lisensi ikut disertakan dan font
  tidak dijual sendiri.
- Sumber resmi: TTF variable dari `github.com/google/fonts`
  (`ofl/redhatdisplay/`), WOFF2 latin/latin-ext dari `fonts.gstatic.com`
  (Red Hat Display v21) lewat CSS API Google Fonts. Diunduh 14 Desember 2026.
- Catatan lokal: file lama `remotion-bukti-render/public/fonts/RedHatDisplay-Black.ttf`
  ternyata byte-identik dengan TTF variable resmi (SHA-256 sama), bukan static
  Black terpisah.
- `font/fonts.css` memakai WOFF2 lokal + fallback stack
  `"Red Hat Display","Segoe UI",system-ui,Arial,sans-serif`, jadi template
  tetap terbaca bila folder `font/` tidak ikut tersalin.
- SVG poster tidak menanam font: pasang TTF dari `font/` di komputer editor,
  atau convert teks ke outline sebelum kirim.
- Instal di Windows/macOS: klik dua kali `font/RedHatDisplay-Variable.ttf`
  (dan varian Italic) lalu Install, untuk dipakai di PowerPoint/Word/Canva desktop.

Checksum semua file font ada di `font/SHA256SUMS`.

## Cara pakai

1. Salin file template yang dibutuhkan; jangan edit master di folder ini.
2. Ganti placeholder, cek disclaimer di kaki template — hapus hanya setelah
   isi final disetujui Afiq untuk publikasi.
3. HTML: buka di browser → Print → Save as PDF, aktifkan
   "Background graphics", margin None untuk poster/sertifikat/slide.
4. Sertifikat bernama dan data peserta tidak disimpan di folder template ini.

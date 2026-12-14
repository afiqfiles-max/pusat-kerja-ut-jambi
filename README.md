# Pusat Kerja UT Jambi — staging publik GitHub Pages

Status 14 Desember 2026 WIB: **paket siap, belum ada repo, belum push,
belum deploy.** Folder ini staging publik terpisah dari app kerja
`pusat-kerja-ut`. Isinya hanya source portal publik + snapshot publik +
workflow GitHub Pages.

Yang sengaja TIDAK ada di sini: route/server admin, pipeline dan source
datanya, kandidat aset yang belum verdict Afiq, screenshot internal,
secret/env, ID folder karantina, data terbatas/internal/rahasia.
Guard `scripts/check-public.mjs` gagal bila pola itu muncul.

Data tampil saat ini masih **SPIKE dummy** berlabel jelas (7 file publik
dummy 14 Desember 2026), bukan data UT nyata. Jangan umumkan link
sebelum Afiq memutuskan data nyata siap.

## Keputusan yang masih milik Afiq

- Nama repo: usulan `pusat-kerja-ut-jambi` (belum final). URL menjadi
  `https://<user>.github.io/<repo>/`.
- Indexing: default `noindex`. Dibuka hanya dengan keputusan eksplisit.
- Upload publik: endpoint kosong sampai Apps Script karantina dideploy.
  Form jujur menyatakan belum terhubung dan tidak mengirim file.
- Data nyata menggantikan SPIKE, dan kapan link boleh diumumkan.

## Langkah Afiq membuat repo dan deploy

1. Di GitHub, buat repository baru:
   - Name: `pusat-kerja-ut-jambi` (atau nama final pilihan Afiq).
   - Visibility: **Public** (GitHub Pages gratis butuh repo publik;
     semua isi repo bisa dibaca siapa pun).
   - Jangan centang README/.gitignore/license bawaan (repo kosong).
2. Beri akses Muse ke repo itu lewat koneksi GitHub Muse
   (pilih repo tersebut saat diminta akses), lalu kabari Utari nama
   repo exact-nya. Utari yang push isi staging ini ke branch `main`
   setelah scan ulang; Afiq tidak perlu menyentuh code.
3. Di repo: **Settings → Pages → Build and deployment → Source:
   GitHub Actions**.
4. Opsional, hanya bila upload sudah dideploy: **Settings → Secrets
   and variables → Actions → Variables → New repository variable**
   `NEXT_PUBLIC_UPLOAD_ENDPOINT` = URL `/exec` Apps Script.
   Tanpa variable ini upload tetap nonaktif.
   Jangan isi variable `SITE_INDEXING` kecuali Afiq memutuskan index.
5. Jalankan deploy manual: tab **Actions → Deploy GitHub Pages →
   Run workflow**, indexing biarkan `noindex`, lalu Run.
   Push pertama tidak otomatis deploy (trigger hanya manual).
6. Verifikasi URL Pages dari job deploy / Settings → Pages:
   - Beranda, Pekerjaan, Aset, Panduan Brand, Kalender, Rekap, Upload
     terbuka tanpa login di HP, link internal tidak 404.
   - `…/robots.txt` berisi `Disallow: /` (noindex).
   - Banner SPIKE tampil; link Drive publik membuka Viewer.
   - `…/admin/` menghasilkan 404 (route admin tidak ikut export).
   - Form upload menyatakan endpoint belum terhubung (selama kosong).

## Build lokal (Utari)

```bash
npm ci
node scripts/check-public.mjs
npm run lint && npm run typecheck && npm test
BASE_PATH=/pusat-kerja-ut-jambi npm run build
```

`BASE_PATH` di workflow diisi otomatis dari `actions/configure-pages`;
jangan hardcode nama repo di `next.config.ts`.

## Rollback

Jalankan ulang workflow dari commit sebelumnya, atau matikan Pages di
Settings → Pages. Menghapus repo butuh keputusan Afiq.

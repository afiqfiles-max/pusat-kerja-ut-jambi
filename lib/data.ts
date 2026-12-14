import snapshot from "@/data/snapshot.json";

// Data MVP berasal dari snapshot spike 14 Desember 2026 (data dummy berlabel SPIKE),
// ditambah palet UT terverifikasi dan logo PNG resmi hasil verdict Afiq
// 14 Desember 2026. SVG Pangkalpinang ditahan; karakter/template tidak dikarang.

export type FileRecord = {
  id: string;
  title: string;
  category: string;
  output: string;
  format: string;
  stage: "mentah" | "final";
  classification: string;
  driveUrl: string;
  size: number;
  mimeType: string;
};

export type WorkItem = {
  id: string;
  slug: string;
  title: string;
  category: string;
  outputs: string[];
  formats: string[];
  status: string;
  description: string;
  tags: string[];
  fileNames: string[];
  driveUrl: string;
  dateLabel: string;
  isSpike: boolean;
  files: FileRecord[];
};

export type PaletteColor = {
  name: string;
  hex: string;
  rgb: string;
  role: string;
};

export type AssetVariant = {
  label: string;
  format: string;
  dimensions: string;
  fileName: string;
  downloadPath: string;
  thumbnailPath?: string;
  driveUrl: string;
  sourceUrl: string;
  checksumSha256: string;
};

export type Asset = {
  slug: string;
  name: string;
  category: string;
  formats: string[];
  rightsStatus: string;
  version: string;
  source: string;
  description: string;
  tags: string[];
  status: "tersedia" | "menunggu-sumber";
  colors?: PaletteColor[];
  variants?: AssetVariant[];
  usageRules: string[];
};

export const WORK_CATEGORIES: Record<string, string> = {
  "liputan-dokumentasi": "Liputan & Dokumentasi",
  "motion-video": "Motion Graphic & Video",
  "desain-poster": "Desain Grafis & Poster",
  "spreadsheet-data": "Spreadsheet & Rekap Data",
  dokumen: "Dokumen, Surat, Notulen & Presentasi",
  laporan: "Laporan Kegiatan",
  sertifikat: "Sertifikat",
  "aplikasi-it": "Aplikasi, Otomasi & IT Support",
};

export const ASSET_CATEGORIES: Record<string, string> = {
  "logo-identitas": "Logo & Identitas UT",
  "karakter-model": "Karakter/Model UT",
  "warna-tipografi": "Palet Warna & Tipografi",
  "template/desain-poster": "Template Desain/Poster",
  "template/sertifikat": "Template Sertifikat",
  "template/laporan": "Template Laporan",
  "template/presentasi": "Template Presentasi",
  "ikon-ilustrasi": "Ikon & Ilustrasi",
  audio: "Audio",
  "foto-video-stock": "Foto/Video Stock",
  "motion-template": "Motion Template & Preset",
};

export const categoryLabel = (slug: string) =>
  WORK_CATEGORIES[slug] ?? ASSET_CATEGORIES[slug] ?? slug;

// Next Image tidak menambahkan basePath ke file public/, sedangkan Next Link
// untuk unduhan sudah menambahkannya. Prefix hanya untuk src gambar.
export const publicAssetPath = (path: string) =>
  `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;

const files: FileRecord[] = snapshot.records.map((r) => ({
  id: r.id,
  title: r.title,
  category: r.category,
  output: r.output,
  format: r.format,
  stage: r.stage as "mentah" | "final",
  classification: r.classification,
  driveUrl: r.drive_url,
  size: r.size,
  mimeType: r.mime_type,
}));

export const works: WorkItem[] = [
  {
    id: snapshot.work.id,
    slug: "spike-pekerjaan-dummy",
    title: snapshot.work.title,
    category: snapshot.work.category,
    outputs: snapshot.work.outputs,
    formats: [...new Set(files.map((f) => f.format))],
    status: "SPIKE — dummy",
    description:
      "Pekerjaan dummy hasil spike teknis 14 Desember 2026 untuk membuktikan folder 01-mentah/02-final, publish Drive Viewer, dan snapshot publik. Bukan pekerjaan UT nyata.",
    tags: ["SPIKE", "dummy"],
    fileNames: files.map((f) => f.title),
    driveUrl: snapshot.work.drive_url,
    dateLabel: "14 Desember 2026 WIB",
    isSpike: true,
    files,
  },
];

export const UT_PALETTE: PaletteColor[] = [
  {
    name: "Biru UT",
    hex: "#034694",
    rgb: "RGB 3, 70, 148",
    role: "Warna primer identitas UT",
  },
  {
    name: "Kuning UT",
    hex: "#FFDE00",
    rgb: "RGB 255, 222, 0",
    role: "Warna aksen identitas UT",
  },
];

const waiting = (
  slug: string,
  name: string,
  category: string,
  description: string,
): Asset => ({
  slug,
  name,
  category,
  formats: [],
  rightsStatus: "Belum ada file — hak pakai belum dicatat",
  version: "—",
  source: "Menunggu sumber resmi UT / file dari Afiq",
  description,
  tags: ["menunggu-sumber"],
  status: "menunggu-sumber",
  usageRules: [
    "Belum boleh dipakai sebagai aset resmi sebelum file sumber dan hak pakainya tercatat.",
  ],
});

export const assets: Asset[] = [
  {
    slug: "palet-warna-ut",
    name: "Palet Warna UT",
    category: "warna-tipografi",
    formats: ["hex", "css variables"],
    rightsStatus: "Warna identitas resmi UT (terverifikasi)",
    version: "14 Desember 2026",
    source: "Graphic Standard Manual UT, terverifikasi pada spike 14 Desember 2026",
    description:
      "Dua warna identitas UT yang sudah terverifikasi. Klik swatch untuk menyalin HEX. Palet lengkap (turunan, CMYK, peran rinci) menunggu verifikasi GSM UT.",
    tags: ["warna", "brand", "hex", "biru", "kuning"],
    status: "tersedia",
    colors: UT_PALETTE,
    usageRules: [
      "Biru UT #034694 sebagai warna primer, Kuning UT #FFDE00 sebagai aksen.",
      "Jangan mengganti HEX dengan perkiraan warna dari screenshot.",
    ],
  },
  {
    slug: "logo-identitas-ut",
    name: "Logo & Identitas UT",
    category: "logo-identitas",
    formats: ["png"],
    rightsStatus:
      "Untuk publikasi resmi dan media komunikasi instansi; wajib mematuhi panduan identitas visual UT. Lisensi terbuka tidak dinyatakan sumber.",
    version: "Verdict Afiq 14 Desember 2026",
    source:
      "Halaman resmi FKIP UT, tombol Download Logo (.PNG): https://fkip.ut.ac.id/akademik/logo-ut/",
    description:
      "Logo Universitas Terbuka PNG transparan 1667×1667. Lingkaran biru terbagi 5 bagian, pena berdiri di atas buku kuning, tulisan UNIVERSITAS TERBUKA di bawah buku. SVG Pangkalpinang ditahan atas verdict Afiq karena warna dan status penawarannya belum layak jadi master.",
    tags: ["logo", "identitas", "png", "transparan", "universitas terbuka"],
    status: "tersedia",
    variants: [
      {
        label: "PNG transparan 1667×1667",
        format: "png",
        dimensions: "1667×1667 px, RGBA transparan, 132.664 byte",
        fileName: "logo-universitas-terbuka.png",
        downloadPath: "/assets/logo-universitas-terbuka.png",
        thumbnailPath: "/assets/logo-universitas-terbuka-thumb.png",
        driveUrl:
          "https://drive.google.com/file/d/1J_ASPzT--Hjfl8jg54d1ryq8Rtg5ql1m/view?usp=drivesdk",
        sourceUrl: "https://fkip.ut.ac.id/assets/uploads/2026/08/logo-ut.png",
        checksumSha256:
          "89c460469f89e5bcd83e306941a50ab7078c63bfde0f9477dd61c3b1359e87f7",
      },
    ],
    usageRules: [
      "Jangan recolor, distorsi, atau mengubah proporsi logo.",
      "Pakai untuk publikasi resmi dan media komunikasi instansi sesuai panduan identitas visual UT.",
      "Warna piksel file sumber tidak persis GSM #034694/#FFDE00; file dipertahankan apa adanya tanpa recolor.",
      "SVG Pangkalpinang belum boleh dipakai sebagai master; statusnya ditahan.",
    ],
  },
  waiting(
    "karakter-model-ut",
    "Karakter/Model UT",
    "karakter-model",
    "Karakter/model UT belum diisi. Butuh file resmi plus status release sebelum ditandai bebas dipakai.",
  ),
  waiting(
    "tipografi-ut",
    "Tipografi UT",
    "warna-tipografi",
    "Nama font resmi, lisensi, dan aturan pakai tipografi menunggu verifikasi GSM UT/Afiq.",
  ),
  waiting(
    "template-desain-poster",
    "Template Desain/Poster",
    "template/desain-poster",
    "Folder template desain/poster sudah dibuat di Drive publik saat spike, isinya belum diisi template nyata.",
  ),
  waiting(
    "template-sertifikat",
    "Template Sertifikat",
    "template/sertifikat",
    "Template sertifikat (tanpa data peserta bernama) belum diisi.",
  ),
  waiting(
    "template-laporan",
    "Template Laporan",
    "template/laporan",
    "Template laporan kegiatan belum diisi.",
  ),
  waiting(
    "template-presentasi",
    "Template Presentasi",
    "template/presentasi",
    "Template presentasi UT Jambi belum diisi.",
  ),
  waiting(
    "ikon-ilustrasi",
    "Ikon & Ilustrasi",
    "ikon-ilustrasi",
    "Ikon dan ilustrasi berulang belum diisi; setiap aset wajib mencatat sumber dan lisensi.",
  ),
  waiting(
    "audio-berulang",
    "Audio Berulang",
    "audio",
    "Audio berulang (musik, jingle, efek) belum diisi; hanya audio dari Afiq atau berlisensi bebas.",
  ),
  waiting(
    "foto-video-stock",
    "Foto/Video Stock",
    "foto-video-stock",
    "Foto/video stock belum diisi; wajib ada sumber, kredit, dan release bila menampilkan orang.",
  ),
  waiting(
    "motion-template",
    "Motion Template & Preset",
    "motion-template",
    "Motion template dan preset belum diisi ke library.",
  ),
];

export const snapshotMeta = {
  generatedAt: snapshot.generated_at,
  libraryCategories: snapshot.library_categories,
  recordCount: snapshot.records.length,
  mentahCount: files.filter((f) => f.stage === "mentah").length,
  finalCount: files.filter((f) => f.stage === "final").length,
};

export const DRIVE_PUBLIC_URL =
  "https://drive.google.com/drive/folders/1deSXdJXZw43vTP205se6Y130S9v0BE3F";

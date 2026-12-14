import snapshot from "@/data/snapshot.json";

// Data MVP berasal dari snapshot spike 14 Desember 2026 (data dummy berlabel SPIKE),
// ditambah aset palet UT terverifikasi. Logo/karakter/template TIDAK dikarang:
// statusnya "menunggu sumber resmi/Afiq" sampai file resminya diisi.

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
  waiting(
    "logo-identitas-ut",
    "Logo & Identitas UT",
    "logo-identitas",
    "Varian logo resmi (SVG, PNG transparan, PNG putih, PDF) belum diisi. Logo UT yang benar berupa lingkaran biru terbagi 5 bagian dengan pena di atas buku — bukan globe bergaris lengkung. File resmi menunggu sumber resmi UT/Afiq, tidak dikarang di sini.",
  ),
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

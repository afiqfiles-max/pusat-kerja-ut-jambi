import snapshot from "@/data/snapshot.json";

// Katalog publik hanya berisi pekerjaan dan file nyata yang sudah
// diklasifikasikan publik. Aset berulang diisi perlahan dari sumber sah.

export type FileRecord = {
  id: string;
  title: string;
  category: string;
  output: string;
  format: string;
  stage: "mentah" | "final";
  classification: string;
  date: string;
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

// Defense-in-depth: portal hanya menampilkan pekerjaan dan record
// klasifikasi publik, walau snapshot hasil generate/edit manual
// menyelundupkan data lain. Pipeline dan guard staging adalah lapisan
// pertama; ini lapisan terakhir.
type SnapshotRecord = {
  id: string;
  title: string;
  category: string;
  output: string;
  format: string;
  stage: "mentah" | "final";
  classification: string;
  date?: string;
  drive_url: string;
  size: number;
  mime_type: string;
};

type SnapshotWork = {
  id: string;
  title: string;
  category: string;
  outputs: string[];
  classification?: string;
  drive_url: string;
};

const publicSnapshot = snapshot as unknown as {
  generated_at: string;
  work: SnapshotWork | null;
  records: SnapshotRecord[];
  library_categories: string[];
};

const files: FileRecord[] = publicSnapshot.records
  .filter((record) => record.classification === "publik")
  .map((record) => ({
    id: record.id,
    title: record.title,
    category: record.category,
    output: record.output,
    format: record.format,
    stage: record.stage,
    classification: record.classification,
    date: record.date ?? "",
    driveUrl: record.drive_url,
    size: record.size,
    mimeType: record.mime_type,
  }));

const slugify = (value: string) =>
  value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "pekerjaan";

const snapshotWork =
  publicSnapshot.work?.classification === "publik" ? publicSnapshot.work : null;
const latestFileDate = files
  .map((file) => file.date)
  .filter(Boolean)
  .sort()
  .at(-1);

export const works: WorkItem[] = snapshotWork
  ? [
      {
        id: snapshotWork.id,
        slug: slugify(snapshotWork.title || snapshotWork.id),
        title: snapshotWork.title,
        category: snapshotWork.category,
        outputs: snapshotWork.outputs,
        formats: [...new Set(files.map((file) => file.format))],
        status: "Publik",
        description: `Pekerjaan publik kategori ${categoryLabel(snapshotWork.category)}.`,
        tags: [snapshotWork.category, ...snapshotWork.outputs],
        fileNames: files.map((file) => file.title),
        driveUrl: snapshotWork.drive_url,
        dateLabel: latestFileDate
          ? `File terbaru ${latestFileDate}`
          : `Snapshot ${publicSnapshot.generated_at}`,
        files,
      },
    ]
  : [];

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
    source: "Graphic Standard Manual UT, terverifikasi 14 Desember 2026",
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
  {
    slug: "tipografi-ut",
    name: "Tipografi — Red Hat Display",
    category: "warna-tipografi",
    formats: ["woff2", "ttf", "css"],
    rightsStatus:
      "SIL Open Font License 1.1 (OFL.txt disertakan); sumber Google Fonts resmi, diunduh 14 Desember 2026. Font resmi GSM UT belum terverifikasi — ini font kerja generik UT Jambi.",
    version: "14 Desember 2026",
    source:
      "Dibuat lokal di templates-ut-jambi/ berbasis GSM #034694/#FFDE00; BUKAN template resmi UT Pusat",
    description:
      "Red Hat Display variable (weight 300–900, normal + italic): WOFF2 latin/latin-ext untuk web dan TTF untuk instal desktop. fonts.css berisi @font-face lokal plus fallback stack.",
    tags: ["font", "tipografi", "red hat display", "ofl"],
    status: "tersedia",
    variants: [
      {
        label: "WOFF2 latin variable",
        format: "woff2",
        dimensions: "30.672 byte",
        fileName: "RedHatDisplay-latin.woff2",
        downloadPath: "/assets/templates-ut-jambi/font/RedHatDisplay-latin.woff2",
        driveUrl: "",
        sourceUrl: "",
        checksumSha256:
          "f7a7830b81e351f89b91f0201de71c8d937e25df5a3e31ecca9b4ee877abedb7",
      },
      {
        label: "TTF variable (instal desktop)",
        format: "ttf",
        dimensions: "98.360 byte",
        fileName: "RedHatDisplay-Variable.ttf",
        downloadPath: "/assets/templates-ut-jambi/font/RedHatDisplay-Variable.ttf",
        driveUrl: "",
        sourceUrl: "",
        checksumSha256:
          "46c9d4c4a2415e7e72020b318f5cda2bcbc9018d78b1a67e480a76d8d6e4b379",
      },
      {
        label: "Lisensi OFL 1.1",
        format: "txt",
        dimensions: "4.394 byte",
        fileName: "OFL.txt",
        downloadPath: "/assets/templates-ut-jambi/font/OFL.txt",
        driveUrl: "",
        sourceUrl: "",
        checksumSha256:
          "435fbfb7e66988b2a06686a4cb966faec733f35d8fe100a1601573c27f3e0bb8",
      },
    ],
    usageRules: ["Sertakan OFL.txt bila font didistribusikan; jangan menjual font-nya sendiri.",
      "Jangan diklaim sebagai font resmi UT sebelum ada verifikasi GSM/Afiq."],
  },
  {
    slug: "template-desain-poster",
    name: "Template Desain/Poster (Generik UT Jambi)",
    category: "template/desain-poster",
    formats: ["html", "svg"],
    rightsStatus:
      "Template generik buatan lokal berbasis GSM; BUKAN template resmi UT Pusat. Logo di dalamnya mengikuti aturan logo UT.",
    version: "14 Desember 2026",
    source:
      "Dibuat lokal di templates-ut-jambi/ berbasis GSM #034694/#FFDE00; BUKAN template resmi UT Pusat",
    description:
      "Poster A4 HTML siap cetak/PDF dan poster feed SVG 1080×1350. Placeholder judul, jadwal, tempat, kontak — tidak ada karakter/model karangan.",
    tags: ["template", "poster", "desain", "generik"],
    status: "tersedia",
    variants: [
      {
        label: "Poster A4 HTML print",
        format: "html",
        dimensions: "A4 portrait, 2.108 byte",
        fileName: "poster-a4.html",
        thumbnailPath: "/assets/templates-ut-jambi/preview/poster-a4-1.png",
        downloadPath: "/assets/templates-ut-jambi/desain-poster/poster-a4.html",
        driveUrl: "",
        sourceUrl: "",
        checksumSha256:
          "f619901c3f993bc4f4805928d776fe9d68df9186d3d99d8fbfefe68690c56c7f",
      },
      {
        label: "Poster feed SVG 1080×1350",
        format: "svg",
        dimensions: "1080×1350, 1.550 byte",
        fileName: "poster-feed-1080x1350.svg",
        downloadPath: "/assets/templates-ut-jambi/desain-poster/poster-feed-1080x1350.svg",
        driveUrl: "",
        sourceUrl: "",
        checksumSha256:
          "2e6450e86f76b6a1275e2eaf76ccc9d0fcd509620e7277a0365eee0db29735f3",
      },
    ],
    usageRules: ["Ganti semua placeholder dan hapus disclaimer hanya setelah isi final disetujui Afiq.",
      "SVG tidak menanam font; pasang Red Hat Display atau convert teks ke outline."],
  },
  {
    slug: "template-sertifikat",
    name: "Template Sertifikat (Generik UT Jambi)",
    category: "template/sertifikat",
    formats: ["html"],
    rightsStatus:
      "Template generik buatan lokal berbasis GSM; BUKAN template resmi UT Pusat.",
    version: "14 Desember 2026",
    source:
      "Dibuat lokal di templates-ut-jambi/ berbasis GSM #034694/#FFDE00; BUKAN template resmi UT Pusat",
    description:
      "Sertifikat A4 landscape HTML print: nama penerima, kegiatan, nomor, dua penandatangan — semua placeholder, tanpa data peserta bernama.",
    tags: ["template", "sertifikat", "generik"],
    status: "tersedia",
    variants: [
      {
        label: "Sertifikat A4 landscape HTML print",
        format: "html",
        dimensions: "A4 landscape, 2.186 byte",
        fileName: "sertifikat-a4-landscape.html",
        thumbnailPath: "/assets/templates-ut-jambi/preview/sertifikat-a4-landscape-1.png",
        downloadPath: "/assets/templates-ut-jambi/sertifikat/sertifikat-a4-landscape.html",
        driveUrl: "",
        sourceUrl: "",
        checksumSha256:
          "10a94014d6c46ccd473353dd82c68db4cfd5100cd0abd5f665f597b703eba41c",
      },
    ],
    usageRules: ["Data penerima bernama tidak disimpan di template/library publik.",
      "Nomor dan penandatangan diisi dari keputusan resmi kegiatan, bukan karangan."],
  },
  {
    slug: "template-laporan-kegiatan",
    name: "Template Laporan Kegiatan (Generik UT Jambi)",
    category: "template/laporan",
    formats: ["html", "md"],
    rightsStatus:
      "Template generik buatan lokal berbasis GSM; BUKAN template resmi UT Pusat.",
    version: "14 Desember 2026",
    source:
      "Dibuat lokal di templates-ut-jambi/ berbasis GSM #034694/#FFDE00; BUKAN template resmi UT Pusat",
    description:
      "Laporan kegiatan 7 bagian (ringkasan, pelaksanaan, capaian, dokumentasi, kendala) versi HTML print A4 dan Markdown.",
    tags: ["template", "laporan", "generik"],
    status: "tersedia",
    variants: [
      {
        label: "Laporan HTML print A4",
        format: "html",
        dimensions: "A4 portrait, 2.594 byte",
        fileName: "laporan-kegiatan.html",
        thumbnailPath: "/assets/templates-ut-jambi/preview/laporan-kegiatan-1.png",
        downloadPath: "/assets/templates-ut-jambi/laporan/laporan-kegiatan.html",
        driveUrl: "",
        sourceUrl: "",
        checksumSha256:
          "b8448f445fdbe0e7bc3103b63952be905781fcf98c48b788781e4a7e64b9477f",
      },
      {
        label: "Laporan Markdown",
        format: "md",
        dimensions: "1.279 byte",
        fileName: "laporan-kegiatan.md",
        downloadPath: "/assets/templates-ut-jambi/laporan/laporan-kegiatan.md",
        driveUrl: "",
        sourceUrl: "",
        checksumSha256:
          "63634f3c103e9d3f020c130965b7a2df61de0a4f4dd66035c912bc9503c99e9d",
      },
    ],
    usageRules: ["Angka capaian wajib dari data kegiatan nyata plus bukti tautan/file."],
  },
  {
    slug: "template-presentasi",
    name: "Template Presentasi (Generik UT Jambi)",
    category: "template/presentasi",
    formats: ["html"],
    rightsStatus:
      "Template generik buatan lokal berbasis GSM; BUKAN template resmi UT Pusat.",
    version: "14 Desember 2026",
    source:
      "Dibuat lokal di templates-ut-jambi/ berbasis GSM #034694/#FFDE00; BUKAN template resmi UT Pusat",
    description:
      "Slide HTML 16:9 lima halaman (cover, agenda, isi, data, penutup), cetak PDF 1 slide per halaman. PPTX belum dibuat karena library-nya tidak terpasang di VM.",
    tags: ["template", "presentasi", "slide", "generik"],
    status: "tersedia",
    variants: [
      {
        label: "Slide HTML 16:9",
        format: "html",
        dimensions: "16:9, 5 slide, 2.889 byte",
        fileName: "presentasi.html",
        thumbnailPath: "/assets/templates-ut-jambi/preview/presentasi-1.png",
        downloadPath: "/assets/templates-ut-jambi/presentasi/presentasi.html",
        driveUrl: "",
        sourceUrl: "",
        checksumSha256:
          "96d4ebf3b85bd260b75d40b61c34311fb1db80c529590a1c489ecef1fa986b1b",
      },
    ],
    usageRules: ["Ganti placeholder; kontak/slogan hanya yang resmi dan disetujui."],
  },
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
  generatedAt: publicSnapshot.generated_at,
  libraryCategories: publicSnapshot.library_categories,
  recordCount: files.length, // hanya publik, sama seperti yang ditampilkan
  mentahCount: files.filter((f) => f.stage === "mentah").length,
  finalCount: files.filter((f) => f.stage === "final").length,
};

export const DRIVE_PUBLIC_URL =
  "https://drive.google.com/drive/folders/1deSXdJXZw43vTP205se6Y130S9v0BE3F";

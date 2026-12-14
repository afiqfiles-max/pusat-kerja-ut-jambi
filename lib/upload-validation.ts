// Validasi upload publik ke karantina (client-side).
// Server endpoint wajib memvalidasi ulang; validasi ini hanya UX + penolakan awal.
// Allowlist mengikuti DESIGN.md §11: tolak executable, script, dan HTML.
// SVG ditolak (bukan disanitasi): sanitasi SVG tidak terbukti aman di
// Apps Script, jadi SVG hanya masuk setelah dicek manual oleh Afiq/Utari.
// Daftar ini subset dari allowlist server (apps-script-upload/Code.gs);
// format yang diterima form WAJIB juga diterima server.

export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024; // 25 MiB

/** Time-trap: form sah butuh minimal waktu ini sebelum terkirim. */
export const MIN_FORM_FILL_MS = 2000;

export const ALLOWED_TYPES: Record<string, string[]> = {
  jpg: ["image/jpeg"],
  jpeg: ["image/jpeg"],
  png: ["image/png"],
  webp: ["image/webp"],
  gif: ["image/gif"],
  mp4: ["video/mp4"],
  mov: ["video/quicktime"],
  mp3: ["audio/mpeg", "audio/mp3", "application/octet-stream", ""],
  wav: ["audio/wav", "audio/x-wav", "audio/wave", "application/octet-stream", ""],
  pdf: ["application/pdf"],
  csv: ["text/csv", "application/csv", "application/vnd.ms-excel", "text/plain"],
  xlsx: [
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/octet-stream",
    "",
  ],
  xls: ["application/vnd.ms-excel", "application/octet-stream", ""],
  docx: [
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/octet-stream",
    "",
  ],
  doc: ["application/msword", "application/octet-stream", ""],
  pptx: [
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    "application/octet-stream",
    "",
  ],
  ppt: ["application/vnd.ms-powerpoint", "application/octet-stream", ""],
  zip: ["application/zip", "application/x-zip-compressed", "application/octet-stream"],
};

// Segmen tengah nama file berupa ekstensi dikenal = double extension.
const KNOWN_EXTENSIONS = new Set([
  ...Object.keys(ALLOWED_TYPES),
  "exe", "dll", "com", "bat", "cmd", "sh", "ps1", "msi", "scr", "jar",
  "apk", "dmg", "php", "py", "js", "mjs", "vbs", "hta", "html", "htm",
  "xhtml", "xml", "svg", "svgz", "jsp", "asp", "aspx", "swf", "lnk",
  "docm", "xlsm", "pptm", "rar", "7z", "tar", "gz", "txt", "odt", "odp",
  "mkv", "avi", "flac", "ogg",
]);

const RESERVED_BASENAMES = new Set([
  "con", "prn", "aux", "nul",
  "com1", "com2", "com3", "com4", "com5", "com6", "com7", "com8", "com9",
  "lpt1", "lpt2", "lpt3", "lpt4", "lpt5", "lpt6", "lpt7", "lpt8", "lpt9",
]);

export type UploadCandidate = {
  name: string;
  size: number;
  type: string;
};

export type ValidationResult =
  | { ok: true; extension: string }
  | { ok: false; errors: string[] };

export function fileExtension(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? "";
  const dot = base.lastIndexOf(".");
  if (dot <= 0 || dot === base.length - 1) return "";
  return base.slice(dot + 1).toLowerCase();
}

/** Nama file berbahaya: traversal, kontrol/bidi, reserved, double extension. */
export function isDangerousFileName(name: string): boolean {
  // Sengaja tanpa trim, sama seperti server: spasi/titik di ujung nama
  // dipotong Windows sehingga ekstensi efektif bisa berubah.
  const trimmed = name;
  if (!trimmed.trim() || trimmed.length > 180) return true;
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) return true;
  if (/[\u202A-\u202E\u2066-\u2069\u200B-\u200F\uFEFF]/.test(trimmed)) return true;
  if (trimmed.includes("/") || trimmed.includes("\\")) return true;
  if (/[<>:"|?*]/.test(trimmed)) return true;
  if (trimmed.startsWith(".") || /[. ]$/.test(trimmed)) return true;
  const segments = trimmed.toLowerCase().split(".");
  if (segments.some((seg) => seg === "")) return true;
  if (RESERVED_BASENAMES.has(segments[0])) return true;
  return segments.slice(1, -1).some((seg) => KNOWN_EXTENSIONS.has(seg));
}

export function validateUploadFile(file: UploadCandidate): ValidationResult {
  const errors: string[] = [];
  const extension = fileExtension(file.name);

  if (isDangerousFileName(file.name)) {
    errors.push(
      "Nama file tidak valid. Hindari path, nama reserved (CON, NUL, COM1), dan ekstensi ganda seperti foto.jpg.png.",
    );
  } else if (!extension || !(extension in ALLOWED_TYPES)) {
    errors.push(
      `Ekstensi ".${extension || "(tidak ada)"}" tidak diizinkan. Format yang diterima: ${Object.keys(ALLOWED_TYPES).join(", ")}.`,
    );
  } else {
    const mime = file.type.split(";")[0].trim().toLowerCase();
    if (!ALLOWED_TYPES[extension].includes(mime)) {
      errors.push(
        `Tipe MIME "${file.type}" tidak cocok dengan ekstensi ".${extension}".`,
      );
    }
  }

  if (!Number.isInteger(file.size) || file.size <= 0) {
    errors.push("File kosong (0 byte).");
  } else if (file.size > MAX_UPLOAD_BYTES) {
    errors.push(
      `Ukuran file ${(file.size / (1024 * 1024)).toFixed(1)} MB melebihi batas 25 MB. File besar dikirim lewat Drive/chat ke Utari.`,
    );
  }

  if (errors.length > 0) return { ok: false, errors };
  return { ok: true, extension };
}

function asciiAt(bytes: Uint8Array, offset: number, length: number): string {
  let out = "";
  for (let i = 0; i < length && offset + i < bytes.length; i++) {
    out += String.fromCharCode(bytes[offset + i]);
  }
  return out;
}

function startsWith(bytes: Uint8Array, signature: number[]): boolean {
  if (bytes.length < signature.length) return false;
  return signature.every((b, i) => bytes[i] === b);
}

/**
 * Magic bytes header file (client-side, UX saja; server memeriksa ulang
 * termasuk central directory ZIP/OOXML). bytes = potongan awal file.
 */
export function checkMagicBytes(bytes: Uint8Array, extension: string): boolean {
  if (bytes.length === 0) return false;
  switch (extension) {
    case "jpg":
    case "jpeg":
      return startsWith(bytes, [0xff, 0xd8, 0xff]);
    case "png":
      return startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    case "gif": {
      const head = asciiAt(bytes, 0, 6);
      return head === "GIF87a" || head === "GIF89a";
    }
    case "webp":
      return asciiAt(bytes, 0, 4) === "RIFF" && asciiAt(bytes, 8, 4) === "WEBP";
    case "mp4": {
      if (asciiAt(bytes, 4, 4) !== "ftyp") return false;
      const brands = [
        "isom", "iso2", "iso3", "iso4", "iso5", "iso6", "avc1",
        "mp41", "mp42", "dash", "MSNV", "NDAS", "3gp4", "3gp5", "3gp6",
      ];
      return brands.includes(asciiAt(bytes, 8, 4));
    }
    case "mov":
      return asciiAt(bytes, 4, 4) === "ftyp" && asciiAt(bytes, 8, 4) === "qt  ";
    case "mp3": {
      if (asciiAt(bytes, 0, 3) === "ID3") return true;
      return (
        bytes.length > 1 &&
        bytes[0] === 0xff &&
        (bytes[1] & 0xe0) === 0xe0 &&
        (bytes[1] & 0x06) === 0x02
      );
    }
    case "wav":
      return asciiAt(bytes, 0, 4) === "RIFF" && asciiAt(bytes, 8, 4) === "WAVE";
    case "pdf":
      return asciiAt(bytes, 0, 5) === "%PDF-";
    case "zip":
      return (
        startsWith(bytes, [0x50, 0x4b, 0x03, 0x04]) ||
        startsWith(bytes, [0x50, 0x4b, 0x05, 0x06]) ||
        startsWith(bytes, [0x50, 0x4b, 0x07, 0x08])
      );
    case "xlsx":
    case "docx":
    case "pptx":
      return startsWith(bytes, [0x50, 0x4b, 0x03, 0x04]);
    case "xls":
    case "doc":
    case "ppt":
      return startsWith(bytes, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
    case "csv": {
      // BOM UTF-8 dibuang sebagai byte agar tidak menyembunyikan markup.
      const start =
        bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf
          ? 3
          : 0;
      const head = asciiAt(bytes, start, Math.min(bytes.length - start, 512));
      if (head.includes("\u0000")) return false;
      const trimmed = head.replace(/^\uFEFF/, "").replace(/^\s+/, "");
      if (!trimmed || trimmed.startsWith("<")) return false;
      return !(trimmed.startsWith("MZ") || trimmed.startsWith("#!"));
    }
    default:
      return false;
  }
}

/** Baca 64 KiB pertama file dan cek magic bytes terhadap ekstensinya. */
export async function validateUploadFileBytes(
  file: UploadCandidate & { slice: (start: number, end: number) => Blob },
): Promise<ValidationResult> {
  const meta = validateUploadFile(file);
  if (!meta.ok) return meta;
  const head = new Uint8Array(
    await file.slice(0, 64 * 1024).arrayBuffer(),
  );
  if (!checkMagicBytes(head, meta.extension)) {
    return {
      ok: false,
      errors: [
        `Isi file tidak cocok dengan format ".${meta.extension}". File mungkin rusak atau ekstensinya diganti manual.`,
      ],
    };
  }
  return meta;
}

/** Honeypot: field tersembunyi yang hanya diisi bot. Terisi = tolak diam-diam di UI. */
export function isHoneypotFilled(value: string | null | undefined): boolean {
  return typeof value === "string" && value.trim().length > 0;
}

/** Time-trap client: true bila form terkirim lebih cepat dari batas wajar. */
export function isSubmittedTooFast(
  formStartedAt: number,
  now: number = Date.now(),
): boolean {
  const elapsed = now - formStartedAt;
  return elapsed >= 0 && elapsed < MIN_FORM_FILL_MS;
}

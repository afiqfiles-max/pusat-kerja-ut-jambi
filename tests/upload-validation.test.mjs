import assert from "node:assert/strict";
import test from "node:test";
import {
  MAX_UPLOAD_BYTES,
  fileExtension,
  isHoneypotFilled,
  validateUploadFile,
} from "../lib/upload-validation.ts";

test("fileExtension mengambil ekstensi terakhir, huruf kecil", () => {
  assert.equal(fileExtension("Poster.Final.PNG"), "png");
  assert.equal(fileExtension("tanpa-ekstensi"), "");
  assert.equal(fileExtension(".gitignore"), "");
});

test("file valid lolos", () => {
  assert.deepEqual(
    validateUploadFile({ name: "poster.png", size: 6657, type: "image/png" }),
    { ok: true, extension: "png" },
  );
  assert.equal(
    validateUploadFile({ name: "data.xlsx", size: 4885, type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }).ok,
    true,
  );
});

test("ekstensi berbahaya / tidak diizinkan ditolak", () => {
  for (const name of ["jahat.exe", "script.js", "halaman.html", "logo.svg", "arsip.rar"]) {
    const result = validateUploadFile({ name, size: 100, type: "application/octet-stream" });
    assert.equal(result.ok, false, name);
  }
});

test("MIME tidak cocok dengan ekstensi ditolak", () => {
  const result = validateUploadFile({ name: "poster.png", size: 100, type: "text/html" });
  assert.equal(result.ok, false);
});

test("ukuran di atas 25 MB dan file kosong ditolak", () => {
  assert.equal(
    validateUploadFile({ name: "video.mp4", size: MAX_UPLOAD_BYTES + 1, type: "video/mp4" }).ok,
    false,
  );
  assert.equal(
    validateUploadFile({ name: "video.mp4", size: MAX_UPLOAD_BYTES, type: "video/mp4" }).ok,
    true,
  );
  assert.equal(validateUploadFile({ name: "kosong.pdf", size: 0, type: "application/pdf" }).ok, false);
});

test("honeypot terisi terdeteksi", () => {
  assert.equal(isHoneypotFilled("https://spam.example"), true);
  assert.equal(isHoneypotFilled(""), false);
  assert.equal(isHoneypotFilled("   "), false);
  assert.equal(isHoneypotFilled(null), false);
  assert.equal(isHoneypotFilled(undefined), false);
});

import {
  checkMagicBytes,
  isDangerousFileName,
  isSubmittedTooFast,
  validateUploadFileBytes,
} from "../lib/upload-validation.ts";

test("office dan audio yang diterima form juga format server", () => {
  const cases = [
    ["surat.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
    ["surat.doc", "application/msword"],
    ["materi.pptx", "application/vnd.openxmlformats-officedocument.presentationml.presentation"],
    ["materi.ppt", "application/vnd.ms-powerpoint"],
    ["audio.mp3", "audio/mpeg"],
    ["audio.wav", "audio/x-wav"],
    ["data.xls", "application/vnd.ms-excel"],
  ];
  for (const [name, type] of cases) {
    assert.equal(validateUploadFile({ name, size: 100, type }).ok, true, name);
  }
  for (const name of ["makro.docm", "makro.xlsm", "makro.pptm", "logo.svgz"]) {
    assert.equal(
      validateUploadFile({ name, size: 100, type: "application/octet-stream" }).ok,
      false,
      name,
    );
  }
});

test("nama file berbahaya ditolak di client", () => {
  const bad = [
    "../../etc/foto.jpg",
    "folder/foto.jpg",
    "folder\\foto.jpg",
    "foto\u0000.jpg",
    "foto\u202Egpj.jpg",
    "foto.jpg:stream",
    "CON.jpg",
    "nul.png",
    "COM1.docx",
    ".tersembunyi.jpg",
    "foto..jpg",
    "foto.jpg.",
    "foto.jpg.png",
    "poster.svg.png",
    "arsip.zip.pdf",
  ];
  for (const name of bad) {
    assert.equal(isDangerousFileName(name), true, JSON.stringify(name));
    assert.equal(
      validateUploadFile({ name, size: 100, type: "image/jpeg" }).ok,
      false,
      JSON.stringify(name),
    );
  }
  assert.equal(isDangerousFileName("Foto Kegiatan (1) 2026.jpg"), false);
  assert.equal(isDangerousFileName("laporan.final.v2.pdf"), false);
});

test("magic bytes client: isi menyamar ditolak", () => {
  const enc = (t) => new TextEncoder().encode(t);
  assert.equal(checkMagicBytes(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]), "jpg"), true);
  assert.equal(checkMagicBytes(enc("<svg onload=alert(1)>"), "png"), false);
  assert.equal(checkMagicBytes(enc("MZ\x90\x00"), "jpg"), false);
  assert.equal(checkMagicBytes(enc("%PDF-1.7"), "pdf"), true);
  assert.equal(checkMagicBytes(enc("GIF89a"), "gif"), true);
  assert.equal(checkMagicBytes(enc("GIF99x"), "gif"), false);
  const ftyp = (brand) => new Uint8Array([0, 0, 0, 24, ...enc("ftyp" + brand)]);
  assert.equal(checkMagicBytes(ftyp("isom"), "mp4"), true);
  assert.equal(checkMagicBytes(ftyp("heic"), "mp4"), false);
  assert.equal(checkMagicBytes(ftyp("qt  "), "mov"), true);
  assert.equal(checkMagicBytes(new Uint8Array([0x50, 0x4b, 0x03, 0x04]), "docx"), true);
  assert.equal(checkMagicBytes(new Uint8Array([0x50, 0x4b, 0x05, 0x06]), "docx"), false);
  assert.equal(checkMagicBytes(enc("ID3\x04\x00"), "mp3"), true);
  assert.equal(checkMagicBytes(new Uint8Array(0), "jpg"), false);
});

test("validateUploadFileBytes membaca header file", async () => {
  const good = new File([new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2])], "foto.jpg", {
    type: "image/jpeg",
  });
  assert.equal((await validateUploadFileBytes(good)).ok, true);
  const disguised = new File(["<html><script>alert(1)</script>"], "foto.jpg", {
    type: "image/jpeg",
  });
  assert.equal((await validateUploadFileBytes(disguised)).ok, false);
});

test("time-trap client", () => {
  assert.equal(isSubmittedTooFast(1000, 1500), true);
  assert.equal(isSubmittedTooFast(1000, 3000), false);
  assert.equal(isSubmittedTooFast(5000, 1000), false); // jam perangkat meleset
});

test("regresi review independen: spasi akhir nama dan BOM CSV", () => {
  // Client wajib selaras server: nama ber-spasi akhir ditolak di browser,
  // bukan lolos lalu ditolak endpoint.
  assert.equal(isDangerousFileName("foto.png "), true);
  assert.equal(isDangerousFileName(" foto.png"), false);
  const bom = new Uint8Array([0xef, 0xbb, 0xbf, ...new TextEncoder().encode("<html>jahat")]);
  assert.equal(checkMagicBytes(bom, "csv"), false);
  const bomCsv = new Uint8Array([0xef, 0xbb, 0xbf, ...new TextEncoder().encode("nama,nilai\na,1")]);
  assert.equal(checkMagicBytes(bomCsv, "csv"), true);
});

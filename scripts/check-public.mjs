// Guard fail-closed untuk staging publik GitHub Pages.
// Memindai source staging + out/ (bila ada) untuk pola yang tidak boleh
// masuk repo publik: route admin, server admin, ID/property karantina,
// hash password, cookie sesi, dan klasifikasi data non-publik.
//
// Pola berupa regex case-insensitive dengan spasi fleksibel: versi lama
// memakai string persis '"classification": "internal"' sehingga bundle
// minified ('"classification":"internal"') lolos dari guard. File biner
// (png/jpg) ikut dipindai sebagai latin1 agar chunk teks/metadata gambar
// tidak jadi jalur selundupan; symlink tidak diikuti keluar root.
import { readdirSync, readFileSync, lstatSync, existsSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.cwd();
const skipDirs = new Set(["node_modules", ".next", ".git"]);
const self = "scripts/check-public.mjs";
// Pola dibangun dinamis supaya file guard ini sendiri tidak memicunya
// (file ini juga dikecualikan eksplisit di walk).
const j = (...parts) => parts.join("");
const bad = [
  new RegExp(j("route", "/", "admin"), "i"),
  new RegExp(j("app", "/", "admin"), "i"),
  new RegExp(j("lib", "/", "admin"), "i"),
  new RegExp(j("admin", "-", "server"), "i"),
  new RegExp(j("inbox", "-", "karantina"), "i"),
  new RegExp(j("INBOX", "_", "FOLDER", "_", "ID")),
  new RegExp(j("password", "_", "hash"), "i"),
  new RegExp(j("internal", "_", "notes"), "i"),
  new RegExp(j("scrypt", "\\$\\d+\\$")),
  new RegExp(j("pkut", "_", "admin", "_", "session")),
  new RegExp(j(":", "8787", "\\b")),
  new RegExp(j('"classification"', "\\s*:\\s*", '"(terbatas|internal|rahasia)"')),
  new RegExp(j("[?&]", "ouid", "=")),
  new RegExp(j("ghp", "_[A-Za-z0-9]{20,}|", "github", "_pat_")),
  new RegExp(j("BEGIN ", "[A-Z ]*", "PRIVATE KEY")),
];
const findings = [];
function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (skipDirs.has(name)) continue;
    const p = join(dir, name);
    const rel = relative(root, p);
    const stat = lstatSync(p);
    if (stat.isSymbolicLink()) {
      findings.push(`${rel}: symlink tidak boleh ada di staging publik`);
    } else if (stat.isDirectory()) {
      if (name === "admin") findings.push(`${rel}/ (folder admin)`);
      walk(p);
    } else if (rel !== self) {
      const text = readFileSync(p, "latin1");
      for (const pat of bad) {
        if (pat.test(text)) findings.push(`${rel}: pola ${pat}`);
      }
    }
  }
}
walk(root);
if (existsSync(join(root, "out", "admin"))) findings.push("out/admin ada di export");
if (findings.length) {
  console.error("CHECK-PUBLIC GAGAL:\n" + findings.join("\n"));
  process.exit(1);
}
console.log("check-public OK: tidak ada route admin / pola terlarang di staging" + (existsSync(join(root, "out")) ? " + out/" : ""));

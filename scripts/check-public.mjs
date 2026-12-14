// Guard fail-closed untuk staging publik GitHub Pages.
// Memindai source staging + out/ (bila ada) untuk pola yang tidak boleh
// masuk repo publik: route admin, server admin, ID/property karantina,
// hash password, cookie sesi, dan klasifikasi data non-publik.
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.cwd();
const skipDirs = new Set(["node_modules", ".next", ".git"]);
const self = "scripts/check-public.mjs";
// Pola dibangun dinamis supaya file guard ini sendiri tidak memicunya.
const bad = [
  ["route", "admin"].join("/"),
  ["app", "admin"].join("/"),
  ["lib", "admin"].join("/"),
  ["admin", "server"].join("-"),
  ["inbox", "karantina"].join("-"),
  ["INBOX", "FOLDER", "ID"].join("_"),
  ["password", "hash"].join("_"),
  ["scrypt", "$"].join(""),
  ["pkut", "admin", "session"].join("_"),
  [":", "8787"].join(""),
  ["classification", '"terbatas"'].join('": '),
  ["classification", '"internal"'].join('": '),
  ["classification", '"rahasia"'].join('": '),
  ["ouid", "="].join(""),
];
const findings = [];
function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (skipDirs.has(name)) continue;
    const p = join(dir, name);
    const rel = relative(root, p);
    if (statSync(p).isDirectory()) {
      if (name === "admin") findings.push(`${rel}/ (folder admin)`);
      walk(p);
    } else if (rel !== self && !name.endsWith(".png") && !name.endsWith(".jpg")) {
      const text = readFileSync(p, "utf8");
      for (const pat of bad) if (text.includes(pat)) findings.push(`${rel}: pola "${pat}"`);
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

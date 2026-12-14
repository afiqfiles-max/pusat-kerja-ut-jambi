import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const root = new URL("../out/", import.meta.url).pathname;
const base = "/pusat-kerja-ut-jambi";
const types = { ".html": "text/html", ".txt": "text/plain", ".png": "image/png", ".json": "application/json", ".css": "text/css", ".js": "text/javascript" };
const server = createServer(async (req, res) => {
  try {
    let path = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    if (path !== base && !path.startsWith(base + "/")) throw new Error("outside base");
    path = path.slice(base.length) || "/";
    if (path.endsWith("/")) path += "index.html";
    const file = normalize(join(root, path));
    const rootNorm = normalize(root).replace(/\/$/, "");
    if (file !== rootNorm && !file.startsWith(rootNorm + "/")) throw new Error("traversal");
    const body = await readFile(file);
    res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404); res.end("404");
  }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const origin = `http://127.0.0.1:${server.address().port}${base}`;
const checks = [
  ["/", 200, "Belum ada pekerjaan publik"],
  ["/pekerjaan/", 200, "Belum ada pekerjaan publik"],
  ["/aset/", 200, "Logo &amp; Identitas UT"],
  ["/aset/logo-identitas-ut/", 200, "logo-universitas-terbuka.png"],
  ["/aset/palet-warna-ut/", 200, "#034694"],
  ["/aset/template-laporan-kegiatan/", 200, "Template Laporan Kegiatan"],
  ["/aset/tipografi-ut/", 200, "File ini tidak punya preview gambar"],
  ["/assets/templates-ut-jambi/preview/laporan-kegiatan-1.png", 200, null],
  ["/panduan-brand/", 200, "Panduan"],
  ["/kalender/", 200, "Belum ada jadwal kegiatan"],
  ["/rekap/", 200, "Belum ada pekerjaan publik"],
  ["/upload/", 200, "Kirim ke karantina"],
  ["/robots.txt", 200, "Disallow: /"],
  ["/assets/logo-universitas-terbuka.png", 200, null],
  ["/assets/logo-universitas-terbuka-thumb.png", 200, null],
  ["/assets/ut-jambi.tokens.json", 200, "#FFDE00"],
  ["/admin/", 404, null],
];
let failed = 0;
for (const [path, status, needle] of checks) {
  const response = await fetch(origin + path);
  const text = needle ? await response.text() : "";
  const ok = response.status === status && (!needle || text.includes(needle));
  console.log(`${ok ? "PASS" : "FAIL"} ${path} HTTP ${response.status}`);
  if (!ok) failed++;
}
let forbiddenChecks = 0;
for (const path of ["/", "/pekerjaan/", "/kalender/", "/rekap/"]) {
  const text = await (await fetch(origin + path)).text();
  const clean = !/spike|dummy/i.test(text);
  forbiddenChecks++;
  console.log(`${clean ? "PASS" : "FAIL"} ${path} tanpa label uji lama`);
  if (!clean) failed++;
}
let imageChecks = 0;
for (const path of ["/aset/template-laporan-kegiatan/", "/aset/tipografi-ut/", "/aset/"]) {
  imageChecks++;
  const text = await (await fetch(origin + path)).text();
  const badImg = /<img[^>]+src="[^"]+\.(?:html|md|woff2|ttf|txt)(?:\?[^"]*)?"/i.test(text);
  console.log(`${badImg ? "FAIL" : "PASS"} ${path} no non-image img src`);
  if (badImg) failed++;
}
server.close();
if (failed) process.exit(1);
console.log(`E2E static ${checks.length + forbiddenChecks + imageChecks}/${checks.length + forbiddenChecks + imageChecks} PASS`);

// E2E browser lokal via CDP (chrome-headless-shell). Tanpa dependency baru.
// Pakai: CHROME_BIN=<path chrome> npm run test:e2e:browser
// Serve out/ di subpath, lalu uji interaksi: filter, tab, copy HEX,
// state form upload, dan cek aksesibilitas dasar.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { spawn } from "node:child_process";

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
  } catch { res.writeHead(404); res.end("404"); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const origin = `http://127.0.0.1:${server.address().port}${base}`;

const chromeBin = process.env.CHROME_BIN;
if (!chromeBin) { console.error("CHROME_BIN belum diisi"); process.exit(2); }
const port = 9333;
const chrome = spawn(chromeBin, [
  "--headless", "--disable-gpu", "--no-sandbox",
  `--remote-debugging-port=${port}`, "--remote-debugging-address=127.0.0.1",
  "about:blank",
], { stdio: "ignore" });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let wsUrl;
for (let i = 0; i < 50 && !wsUrl; i++) {
  try {
    const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    wsUrl = list.find((t) => t.type === "page")?.webSocketDebuggerUrl;
  } catch { /* chrome belum siap */ }
  if (!wsUrl) await sleep(200);
}
if (!wsUrl) { console.error("CDP tidak siap"); chrome.kill(); server.close(); process.exit(1); }

const ws = new WebSocket(wsUrl);
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let seq = 0;
const pending = new Map();
ws.addEventListener("message", (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
});
const cdp = (method, params = {}) => new Promise((resolve) => {
  const id = ++seq; pending.set(id, resolve);
  ws.send(JSON.stringify({ id, method, params }));
});
await cdp("Page.enable");
await cdp("Runtime.enable");
await cdp("Browser.grantPermissions", { origin, permissions: ["clipboardReadWrite", "clipboardSanitizedWrite"] }).catch(() => {});

async function goto(path) {
  await cdp("Page.navigate", { url: origin + path });
  await sleep(1200);
}
async function evaluate(expression) {
  const res = await cdp("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (res.result?.exceptionDetails) throw new Error(JSON.stringify(res.result.exceptionDetails));
  return res.result?.result?.value;
}

let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failed++;
};

// 1. Beranda: skip link, heading, alt, label
await goto("/");
check("skip link ada", await evaluate(`!!document.querySelector('a[href="#konten-utama"]')`));
check("main#konten-utama ada", await evaluate(`!!document.querySelector('main#konten-utama')`));
check("satu h1", await evaluate(`document.querySelectorAll('h1').length`) === 1);
check("semua img punya alt", await evaluate(`[...document.images].every(i => i.hasAttribute('alt'))`));
check("skip link bisa fokus", await evaluate(`(() => { const a = document.querySelector('a[href="#konten-utama"]'); a.focus(); return document.activeElement === a; })()`));

// 2. Katalog pekerjaan kosong: filter tetap bekerja dan empty state jujur.
await goto("/pekerjaan/");
const workLinksBefore = await evaluate(`document.querySelectorAll('main a[href*="/pekerjaan/"]').length`);
const emptyStateBefore = await evaluate(`document.body.textContent.includes('Belum ada pekerjaan publik')`);
const changed = await evaluate(`(() => {
  const sel = document.querySelector('#filter-kategori');
  if (!sel) return 'no-select';
  const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
  setter.call(sel, 'desain-poster');
  sel.dispatchEvent(new Event('change', { bubbles: true }));
  return sel.value;
})()`);
await sleep(600);
const workLinksAfter = await evaluate(`document.querySelectorAll('main a[href*="/pekerjaan/"]').length`);
const emptyStateAfter = await evaluate(`document.body.textContent.includes('Belum ada pekerjaan publik')`);
check(
  "katalog kosong tetap kosong setelah filter kategori",
  changed === "desain-poster" && workLinksBefore === 0 && workLinksAfter === 0 && emptyStateBefore && emptyStateAfter,
  `sebelum=${workLinksBefore} sesudah=${workLinksAfter} nilai=${changed}`,
);

// 3. Kalender dan rekap kosong tanpa label uji lama.
await goto("/kalender/");
check("kalender kosong", await evaluate(`document.body.textContent.includes('Belum ada jadwal kegiatan')`));
check("kalender tanpa label uji lama", await evaluate(`!/spike|dummy/i.test(document.body.textContent)`));
await goto("/rekap/");
check("rekap nol pekerjaan", await evaluate(`document.body.textContent.includes('Belum ada pekerjaan publik')`));
check("rekap tanpa label uji lama", await evaluate(`!/spike|dummy/i.test(document.body.textContent)`));

// 4. Copy HEX palet
await goto("/aset/palet-warna-ut/");
const copyClicked = await evaluate(`(() => {
  const btn = [...document.querySelectorAll('button')].find(b => b.textContent.includes('#034694'));
  if (!btn) return false;
  btn.click();
  return true;
})()`);
await sleep(800);
const copied = await evaluate(`document.body.textContent.includes('Tersalin')`);
check("copy HEX memberi status Tersalin", copyClicked && copied);

// 5. Form upload: label, aria-describedby, tombol, tanpa upload file
await goto("/upload/");
check("label file terhubung", await evaluate(`!!document.querySelector('label[for="upload-file"]') && !!document.querySelector('#upload-file')`));
check("aria-describedby file", await evaluate(`(document.querySelector('#upload-file')?.getAttribute('aria-describedby') || '').includes('upload-file-bantuan')`));
check("tombol kirim ada", await evaluate(`[...document.querySelectorAll('button')].some(b => b.textContent.includes('Kirim ke karantina'))`));
check("semua input berlabel", await evaluate(`[...document.querySelectorAll('input,select,textarea')].filter(el => el.type !== 'hidden' && el.id !== 'upload-website').every(el => el.id && document.querySelector('label[for="' + el.id + '"]'))`));

// 6. Kontras token brand terhadap putih/hitam (WCAG ratio)
const contrast = await evaluate(`(() => {
  const lum = (hex) => {
    const c = [1,3,5].map(i => parseInt(hex.slice(i, i+2), 16) / 255)
      .map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const ratio = (a, b) => (Math.max(a,b) + 0.05) / (Math.min(a,b) + 0.05);
  return {
    biruDiPutih: ratio(lum('#034694'), lum('#ffffff')),
    kuningDiHitam: ratio(lum('#FFDE00'), lum('#000000')),
    kuningDiPutih: ratio(lum('#FFDE00'), lum('#ffffff')),
  };
})()`);
check("kontras biru #034694 di putih >= 4.5", contrast.biruDiPutih >= 4.5, contrast.biruDiPutih.toFixed(2));
check("kontras kuning #FFDE00 di hitam >= 4.5", contrast.kuningDiHitam >= 4.5, contrast.kuningDiHitam.toFixed(2));
console.log(`INFO kontras kuning di putih ${contrast.kuningDiPutih.toFixed(2)} (jangan untuk teks kecil di putih)`);

ws.close(); chrome.kill(); server.close();
if (failed) { console.log(`E2E browser ${failed} FAIL`); process.exit(1); }
console.log("E2E browser semua PASS");

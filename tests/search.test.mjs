import assert from "node:assert/strict";
import test from "node:test";
import { filterAssets, filterWorks, matchesQuery, uniqueValues } from "../lib/search.ts";

const works = [
  {
    title: "SPIKE pekerjaan dummy",
    category: "desain-poster",
    outputs: ["foto", "poster", "spreadsheet"],
    formats: ["jpg", "png", "xlsx"],
    status: "SPIKE — dummy",
    fileNames: ["SPIKE-poster-final.png", "SPIKE-spreadsheet-final.xlsx"],
  },
  {
    title: "Liputan wisuda",
    category: "liputan-dokumentasi",
    outputs: ["foto", "video"],
    formats: ["jpg", "mp4"],
    status: "final",
    fileNames: ["wisuda.mp4"],
  },
];

test("matchesQuery: semua kata kunci harus cocok, case-insensitive", () => {
  assert.equal(matchesQuery(["Poster Final"], "poster final"), true);
  assert.equal(matchesQuery(["Poster Final"], "poster video"), false);
  assert.equal(matchesQuery(["apa pun"], "  "), true);
});

test("filterWorks: kategori desain-poster", () => {
  const result = filterWorks(works, { category: "desain-poster" });
  assert.equal(result.length, 1);
  assert.equal(result[0].title, "SPIKE pekerjaan dummy");
});

test("filterWorks: output + format + status digabung (AND)", () => {
  assert.equal(filterWorks(works, { output: "foto", format: "mp4" }).length, 1);
  assert.equal(filterWorks(works, { output: "poster", format: "mp4" }).length, 0);
  assert.equal(filterWorks(works, { status: "final" }).length, 1);
});

test("filterWorks: query mencari nama file", () => {
  assert.equal(filterWorks(works, { query: "spreadsheet-final" }).length, 1);
  assert.equal(filterWorks(works, { query: "TERBATAS" }).length, 0);
});

const assets = [
  {
    name: "Palet Warna UT",
    category: "warna-tipografi",
    formats: ["hex"],
    rightsStatus: "Warna identitas resmi UT (terverifikasi)",
    tags: ["biru", "kuning"],
  },
  {
    name: "Logo & Identitas UT",
    category: "logo-identitas",
    formats: [],
    rightsStatus: "Belum ada file — hak pakai belum dicatat",
  },
];

test("filterAssets: query, kategori, format, hak pakai", () => {
  assert.equal(filterAssets(assets, { query: "palet" }).length, 1);
  assert.equal(filterAssets(assets, { category: "logo-identitas" }).length, 1);
  assert.equal(filterAssets(assets, { format: "hex" }).length, 1);
  assert.equal(
    filterAssets(assets, { rightsStatus: "Belum ada file — hak pakai belum dicatat" }).length,
    1,
  );
  assert.equal(filterAssets(assets, { query: "karakter" }).length, 0);
});

test("uniqueValues: unik dan terurut", () => {
  assert.deepEqual(uniqueValues([["b", "a"], ["a", "c"]]), ["a", "b", "c"]);
});

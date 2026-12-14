"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { RotateCcw, Search } from "lucide-react";
import { WorkCard } from "@/components/domain/cards";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SelectNative } from "@/components/ui/select-native";
import { WORK_CATEGORIES, categoryLabel, works } from "@/lib/data";
import { filterWorks, uniqueValues } from "@/lib/search";

function WorkListInner() {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(searchParams.get("kategori") ?? "");
  const [output, setOutput] = useState("");
  const [format, setFormat] = useState("");
  const [status, setStatus] = useState("");

  const outputs = useMemo(() => uniqueValues(works.map((w) => w.outputs)), []);
  const formats = useMemo(() => uniqueValues(works.map((w) => w.formats)), []);
  const statuses = useMemo(() => uniqueValues(works.map((w) => [w.status])), []);

  const results = useMemo(
    () => filterWorks(works, { query, category, output, format, status }),
    [query, category, output, format, status],
  );

  const activeChips: Array<[string, () => void]> = [];
  if (category) activeChips.push([`Kategori: ${categoryLabel(category)}`, () => setCategory("")]);
  if (output) activeChips.push([`Output: ${output}`, () => setOutput("")]);
  if (format) activeChips.push([`Format: ${format}`, () => setFormat("")]);
  if (status) activeChips.push([`Status: ${status}`, () => setStatus("")]);

  const reset = () => {
    setQuery("");
    setCategory("");
    setOutput("");
    setFormat("");
    setStatus("");
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
          <Label htmlFor="cari-pekerjaan">Cari</Label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              id="cari-pekerjaan"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Judul, file, tag…"
              className="pl-9"
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="filter-kategori">Kategori</Label>
          <SelectNative
            id="filter-kategori"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">Semua kategori</option>
            {Object.entries(WORK_CATEGORIES).map(([slug, label]) => (
              <option key={slug} value={slug}>
                {label}
              </option>
            ))}
          </SelectNative>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="filter-output">Output</Label>
          <SelectNative
            id="filter-output"
            value={output}
            onChange={(e) => setOutput(e.target.value)}
          >
            <option value="">Semua output</option>
            {outputs.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </SelectNative>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="filter-format">Format</Label>
          <SelectNative
            id="filter-format"
            value={format}
            onChange={(e) => setFormat(e.target.value)}
          >
            <option value="">Semua format</option>
            {formats.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </SelectNative>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="filter-status">Status</Label>
          <SelectNative
            id="filter-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">Semua status</option>
            {statuses.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </SelectNative>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <p className="text-sm text-muted-foreground" role="status">
          {results.length} dari {works.length} pekerjaan
        </p>
        {activeChips.map(([label, clear]) => (
          <button key={label} type="button" onClick={clear} aria-label={`Hapus filter ${label}`}>
            <Badge variant="secondary">{label} ×</Badge>
          </button>
        ))}
        {activeChips.length > 0 || query ? (
          <Button type="button" variant="ghost" size="sm" onClick={reset}>
            <RotateCcw aria-hidden /> Reset
          </Button>
        ) : null}
      </div>

      {results.length === 0 ? (
        <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
          {works.length === 0
            ? "Belum ada pekerjaan publik. Katalog akan terisi dari kegiatan nyata, sedangkan aset berulang diisi perlahan."
            : "Tidak ada pekerjaan yang cocok. Longgarkan filter atau reset pencarian."}
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((work) => (
            <WorkCard key={work.id} work={work} />
          ))}
        </div>
      )}
    </div>
  );
}

export function WorkList() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Memuat daftar pekerjaan…</p>}>
      <WorkListInner />
    </Suspense>
  );
}

"use client";

import { useMemo, useState } from "react";
import { RotateCcw, Search } from "lucide-react";
import { AssetCard } from "@/components/domain/cards";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SelectNative } from "@/components/ui/select-native";
import { ASSET_CATEGORIES, assets } from "@/lib/data";
import { filterAssets, uniqueValues } from "@/lib/search";

export function AssetList() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [format, setFormat] = useState("");
  const [rightsStatus, setRightsStatus] = useState("");

  const formats = useMemo(() => uniqueValues(assets.map((a) => a.formats)), []);
  const rights = useMemo(() => uniqueValues(assets.map((a) => [a.rightsStatus])), []);
  const results = useMemo(
    () => filterAssets(assets, { query, category, format, rightsStatus }),
    [query, category, format, rightsStatus],
  );

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-1.5">
          <Label htmlFor="cari-aset">Cari</Label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              id="cari-aset"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Palet, logo, template…"
              className="pl-9"
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="filter-kategori-aset">Kategori</Label>
          <SelectNative
            id="filter-kategori-aset"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">Semua kategori</option>
            {Object.entries(ASSET_CATEGORIES).map(([slug, label]) => (
              <option key={slug} value={slug}>
                {label}
              </option>
            ))}
          </SelectNative>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="filter-format-aset">Format</Label>
          <SelectNative
            id="filter-format-aset"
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
          <Label htmlFor="filter-hak-aset">Hak pakai</Label>
          <SelectNative
            id="filter-hak-aset"
            value={rightsStatus}
            onChange={(e) => setRightsStatus(e.target.value)}
          >
            <option value="">Semua status hak</option>
            {rights.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </SelectNative>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <p className="text-sm text-muted-foreground" role="status">
          {results.length} dari {assets.length} aset
        </p>
        {query || category || format || rightsStatus ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setQuery("");
              setCategory("");
              setFormat("");
              setRightsStatus("");
            }}
          >
            <RotateCcw aria-hidden /> Reset
          </Button>
        ) : null}
      </div>

      {results.length === 0 ? (
        <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
          Tidak ada aset yang cocok. Sebagian kategori masih menunggu sumber
          resmi/Afiq dan diisi perlahan.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((asset) => (
            <AssetCard key={asset.slug} asset={asset} />
          ))}
        </div>
      )}
    </div>
  );
}

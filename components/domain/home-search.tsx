"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { AssetCard, WorkCard } from "@/components/domain/cards";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { assets, works } from "@/lib/data";
import { filterAssets, filterWorks } from "@/lib/search";

export function HomeSearch() {
  const [query, setQuery] = useState("");
  const foundWorks = useMemo(() => filterWorks(works, { query }), [query]);
  const foundAssets = useMemo(() => filterAssets(assets, { query }), [query]);
  const searching = query.trim().length > 0;

  return (
    <section aria-label="Pencarian global" className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="pencarian-global">Cari pekerjaan, file, atau aset</Label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            id="pencarian-global"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Contoh: poster, palet, motion, spreadsheet"
            className="h-12 pl-9 text-base"
          />
        </div>
        {searching ? (
          <p className="text-sm text-muted-foreground" role="status">
            {foundWorks.length} pekerjaan dan {foundAssets.length} aset cocok dengan
            &ldquo;{query}&rdquo;.
          </p>
        ) : null}
      </div>

      {searching && foundWorks.length === 0 && foundAssets.length === 0 ? (
        <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
          Tidak ada hasil. Coba kata kunci lain, misalnya kategori atau format file.
        </p>
      ) : null}

      {!searching && works.length === 0 ? (
        <section aria-label="Pekerjaan terbaru" className="space-y-3">
          <h2 className="text-lg font-semibold">Pekerjaan terbaru</h2>
          <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
            Belum ada pekerjaan publik.
          </p>
        </section>
      ) : null}

      {foundWorks.length > 0 ? (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">
            {searching ? "Pekerjaan yang cocok" : "Pekerjaan terbaru"}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {foundWorks.map((work) => (
              <WorkCard key={work.id} work={work} />
            ))}
          </div>
        </div>
      ) : null}

      {foundAssets.length > 0 ? (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">
            {searching ? "Aset yang cocok" : "Aset berulang"}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {foundAssets.slice(0, searching ? undefined : 6).map((asset) => (
              <AssetCard key={asset.slug} asset={asset} />
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}

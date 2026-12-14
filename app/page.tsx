import Link from "next/link";
import { FolderOpen, Upload } from "lucide-react";
import { PaletteSwatch } from "@/components/domain/cards";
import { HomeSearch } from "@/components/domain/home-search";
import { Button } from "@/components/ui/button";
import {
  DRIVE_PUBLIC_URL,
  UT_PALETTE,
  WORK_CATEGORIES,
  assets,
  snapshotMeta,
  works,
} from "@/lib/data";

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="space-y-4">
        <h1 className="text-2xl font-bold leading-tight sm:text-3xl">
          Satu tempat untuk pekerjaan &amp; aset UT Jambi
        </h1>
        <p className="max-w-3xl text-muted-foreground">
          Liputan, motion graphic, desain/poster, spreadsheet, dokumen, laporan,
          sertifikat, sampai aplikasi/IT — satu pekerjaan satu folder{" "}
          <code className="rounded bg-muted px-1 py-0.5 text-sm">01-mentah</code> dan{" "}
          <code className="rounded bg-muted px-1 py-0.5 text-sm">02-final</code>.
          Katalog ini terbuka tanpa login; upload publik masuk karantina dulu.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="accent">
            <Link href="/upload/">
              <Upload aria-hidden /> Upload ke karantina
            </Link>
          </Button>
          <Button asChild variant="outline">
            <a href={DRIVE_PUBLIC_URL} target="_blank" rel="noreferrer">
              <FolderOpen aria-hidden /> Buka Drive publik
            </a>
          </Button>
        </div>
        <dl className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-4">
          {[
            ["Pekerjaan publik", String(works.length)],
            ["File publik", String(snapshotMeta.recordCount)],
            ["Mentah / final", `${snapshotMeta.mentahCount} / ${snapshotMeta.finalCount}`],
            ["Aset terdaftar", String(assets.length)],
          ].map(([label, value]) => (
            <div key={label} className="rounded-lg border bg-card p-3">
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="text-xl font-bold">{value}</dd>
            </div>
          ))}
        </dl>
        {works.length === 0 ? (
          <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
            Belum ada pekerjaan publik. Katalog pekerjaan akan terisi dari kegiatan
            nyata, sedangkan aset berulang diisi perlahan dari sumber yang sah.
          </p>
        ) : null}
      </section>

      <HomeSearch />

      <section aria-label="Kategori pekerjaan" className="space-y-3">
        <h2 className="text-lg font-semibold">Kategori pekerjaan</h2>
        <div className="flex flex-wrap gap-2">
          {Object.entries(WORK_CATEGORIES).map(([slug, label]) => (
            <Button key={slug} asChild variant="secondary" size="sm">
              <Link href={`/pekerjaan/?kategori=${slug}`}>{label}</Link>
            </Button>
          ))}
        </div>
      </section>

      <section aria-label="Palet warna UT" className="space-y-3">
        <h2 className="text-lg font-semibold">Palet warna UT terverifikasi</h2>
        <p className="text-sm text-muted-foreground">
          Klik swatch untuk menyalin HEX.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          {UT_PALETTE.map((color) => (
            <PaletteSwatch key={color.hex} color={color} />
          ))}
        </div>
      </section>
    </div>
  );
}

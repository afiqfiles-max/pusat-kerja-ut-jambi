import type { Metadata } from "next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { assets, categoryLabel, snapshotMeta, works } from "@/lib/data";

export const metadata: Metadata = { title: "Rekap — Pusat Kerja UT Jambi" };

function countBy(values: string[]): Array<[string, number]> {
  const map = new Map<string, number>();
  for (const value of values) map.set(value, (map.get(value) ?? 0) + 1);
  return [...map.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "id"));
}

export default function RekapPage() {
  const allFiles = works.flatMap((w) => w.files);
  const byCategory = countBy(allFiles.map((f) => categoryLabel(f.category)));
  const byOutput = countBy(allFiles.map((f) => f.output));
  const byFormat = countBy(allFiles.map((f) => f.format));
  const availableAssets = assets.filter((a) => a.status === "tersedia").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Rekap</h1>
        <p className="text-muted-foreground">
          Rekap mingguan (operasional) dan bulanan (evaluatif) dibuat dari data yang
          sama dengan katalog. Angka di bawah dihitung dari katalog nyata per{" "}
          {snapshotMeta.generatedAt}; rekap Docs + mirror Sheet produksi belum aktif.
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Pekerjaan publik", works.length],
          ["File publik", snapshotMeta.recordCount],
          ["File mentah", snapshotMeta.mentahCount],
          ["File final", snapshotMeta.finalCount],
          ["Aset terdaftar", assets.length],
          ["Aset tersedia", availableAssets],
          ["Aset menunggu sumber", assets.length - availableAssets],
          ["Kategori library", snapshotMeta.libraryCategories.length],
        ].map(([label, value]) => (
          <div key={label} className="rounded-lg border bg-card p-3">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="text-xl font-bold">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-4 lg:grid-cols-3">
        {[
          ["File per kategori", byCategory],
          ["File per output", byOutput],
          ["File per format", byFormat],
        ].map(([title, rows]) => (
          <Card key={title as string}>
            <CardHeader>
              <CardTitle className="text-base">{title as string}</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Kelompok</TableHead>
                    <TableHead className="text-right">Jumlah</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(rows as Array<[string, number]>).length === 0 ? (
                    <TableRow>
                      <TableCell className="text-muted-foreground" colSpan={2}>
                        Belum ada file publik.
                      </TableCell>
                    </TableRow>
                  ) : null}
                  {(rows as Array<[string, number]>).map(([label, count]) => (
                    <TableRow key={label}>
                      <TableCell>{label}</TableCell>
                      <TableCell className="text-right font-medium">{count}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Status rekap produksi</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>
            Angka pada halaman ini berasal langsung dari katalog publik. Rekap Docs
            dan mirror Sheet produksi belum aktif, jadi halaman ini tidak mengklaim
            keduanya sudah berjalan.
          </p>
          <p>
            Belum ada pekerjaan publik, sehingga backlog, pekerjaan terhambat, dan
            deadline berikutnya juga belum ada datanya.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

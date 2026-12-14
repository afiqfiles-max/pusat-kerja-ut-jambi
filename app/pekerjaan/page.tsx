import type { Metadata } from "next";
import { WorkList } from "@/components/domain/work-list";

export const metadata: Metadata = { title: "Pekerjaan — Pusat Kerja UT Jambi" };

export default function PekerjaanPage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Pekerjaan</h1>
        <p className="text-muted-foreground">
          Filter kategori, output, format, dan status berjalan di browser. Saat ini
          baru ada pekerjaan dummy SPIKE dari snapshot 14 Desember 2026.
        </p>
      </div>
      <WorkList />
    </div>
  );
}

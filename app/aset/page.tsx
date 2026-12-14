import type { Metadata } from "next";
import { AssetList } from "@/components/domain/asset-list";

export const metadata: Metadata = { title: "Aset Berulang — Pusat Kerja UT Jambi" };

export default function AsetPage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Aset Berulang</h1>
        <p className="text-muted-foreground">
          Logo, karakter/model, palet, template (termasuk desain/poster), ikon, audio,
          stock, dan motion template. Aset diisi perlahan; yang belum ada file
          resminya ditandai menunggu sumber resmi/Afiq — tidak dikarang.
        </p>
      </div>
      <AssetList />
    </div>
  );
}

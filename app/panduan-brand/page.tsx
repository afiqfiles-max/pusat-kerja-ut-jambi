import type { Metadata } from "next";
import Link from "next/link";
import { Hourglass } from "lucide-react";
import { PaletteSwatch } from "@/components/domain/cards";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UT_PALETTE } from "@/lib/data";

export const metadata: Metadata = { title: "Panduan Brand — Pusat Kerja UT Jambi" };

const WAITING_SECTIONS = [
  {
    title: "Tipografi",
    slug: "tipografi-ut",
    body: "Red Hat Display tersedia sebagai font kerja generik berlisensi OFL. Font resmi GSM UT masih menunggu verifikasi.",
  },
  {
    title: "Karakter/Model",
    slug: "karakter-model-ut",
    body: "Karakter/model UT dan status release menunggu sumber resmi. Tanpa release jelas, tidak ditandai bebas dipakai.",
  },
  {
    title: "Fotografi & Motion",
    slug: "motion-template",
    body: "Panduan fotografi dan motion menunggu aset serta aturan resmi. Motion template belum diisi ke library.",
  },
  {
    title: "Template",
    slug: "template-desain-poster",
    body: "Template generik UT Jambi untuk desain/poster, sertifikat, laporan, dan presentasi sudah tersedia. Template resmi UT Pusat belum ada di library.",
  },
];

export default function PanduanBrandPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Panduan Brand UT Jambi</h1>
        <p className="text-muted-foreground">
          Hanya bagian terverifikasi yang ditampilkan sebagai aturan. Sisanya ditandai
          menunggu sumber resmi — bukan dikarang.
        </p>
      </div>

      <section aria-label="Warna" className="space-y-3">
        <h2 className="text-lg font-semibold">Warna terverifikasi</h2>
        <p className="text-sm text-muted-foreground">
          Klik swatch untuk menyalin HEX. Palet lengkap (turunan dan CMYK) menunggu
          verifikasi GSM UT.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          {UT_PALETTE.map((color) => (
            <PaletteSwatch key={color.hex} color={color} />
          ))}
        </div>
        <Button asChild variant="outline" size="sm">
          <Link href="/aset/palet-warna-ut/">Detail aset palet warna</Link>
        </Button>
      </section>

      <section aria-label="Logo" className="space-y-3">
        <h2 className="text-lg font-semibold">Logo tersedia</h2>
        <p className="max-w-3xl text-sm text-muted-foreground">
          Logo Universitas Terbuka PNG transparan 1667×1667 dari halaman resmi FKIP UT
          sudah masuk library atas verdict Afiq 14 Desember 2026. Jangan recolor atau
          distorsi. SVG Pangkalpinang ditahan.
        </p>
        <Button asChild variant="outline" size="sm">
          <Link href="/aset/logo-identitas-ut/">Preview dan unduh logo</Link>
        </Button>
      </section>

      <Alert>
        <Hourglass aria-hidden />
        <AlertTitle>Sebagian panduan belum terisi</AlertTitle>
        <AlertDescription>
          Logo PNG, palet warna, tipografi kerja, dan template generik UT Jambi sudah
          tersedia. Karakter/model, fotografi, dan motion diisi perlahan setelah ada
          sumber resmi UT atau file dari Afiq. SVG Pangkalpinang ditahan dan belum
          jadi master.
        </AlertDescription>
      </Alert>

      <section aria-label="Status bagian panduan" className="grid gap-4 sm:grid-cols-2">
        {WAITING_SECTIONS.map((section) => (
          <Card key={section.title}>
            <CardHeader>
              <CardTitle className="text-base">{section.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">{section.body}</p>
              <Button asChild variant="outline" size="sm">
                <Link href={`/aset/${section.slug}/`} aria-label={`Lihat aset ${section.title}`}>Lihat aset</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </section>
    </div>
  );
}

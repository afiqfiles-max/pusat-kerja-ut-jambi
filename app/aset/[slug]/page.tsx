import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Download, ExternalLink, FileText, Hourglass } from "lucide-react";
import { PaletteSwatch } from "@/components/domain/cards";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { assets, categoryLabel, publicAssetPath } from "@/lib/data";

export function generateStaticParams() {
  return assets.map((asset) => ({ slug: asset.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const asset = assets.find((a) => a.slug === slug);
  return { title: asset ? `${asset.name} — Pusat Kerja UT Jambi` : "Aset" };
}

export default async function AsetDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const asset = assets.find((a) => a.slug === slug);
  if (!asset) notFound();
  const waitingSource = asset.status === "menunggu-sumber";

  return (
    <div className="space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2">
        <Link href="/aset/">
          <ArrowLeft aria-hidden /> Semua aset
        </Link>
      </Button>

      <div className="space-y-3">
        <div className="flex flex-wrap gap-1.5">
          <Badge>{categoryLabel(asset.category)}</Badge>
          {waitingSource ? (
            <Badge variant="outline">Menunggu sumber resmi/Afiq</Badge>
          ) : (
            <Badge variant="accent">Tersedia</Badge>
          )}
        </div>
        <h1 className="text-2xl font-bold leading-tight">{asset.name}</h1>
        <p className="max-w-3xl text-muted-foreground">{asset.description}</p>
      </div>

      {waitingSource ? (
        <Alert>
          <Hourglass aria-hidden />
          <AlertTitle>File belum tersedia</AlertTitle>
          <AlertDescription>
            Aset ini belum diisi dari sumber resmi UT atau file Afiq, jadi tidak ada
            preview/download yang ditampilkan. Mengarang logo, karakter, atau template
            berisiko salah identitas dan hak pakai.
          </AlertDescription>
        </Alert>
      ) : null}

      {asset.variants?.length ? (
        <section aria-label="Preview dan unduhan aset" className="space-y-4">
          {asset.variants.map((variant) => (
            <Card key={variant.fileName}>
              <CardHeader>
                <CardTitle className="text-base">{variant.label}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-center rounded-md border bg-white p-4 sm:p-8">
                  {variant.thumbnailPath ||
                  ["png", "jpg", "jpeg", "webp", "gif", "svg"].includes(variant.format) ? (
                    <Image
                      src={publicAssetPath(variant.thumbnailPath ?? variant.downloadPath)}
                      alt={`Preview ${asset.name}`}
                      width={1200}
                      height={900}
                      sizes="(max-width: 640px) 100vw, 512px"
                      className="h-auto max-h-[32rem] w-auto max-w-full object-contain"
                      priority
                    />
                  ) : (
                    <div className="py-10 text-center text-muted-foreground">
                      <FileText className="mx-auto size-12" aria-hidden />
                      <p className="mt-3 font-medium uppercase">{variant.format}</p>
                      <p className="text-sm">File ini tidak punya preview gambar. Unduh untuk membuka.</p>
                    </div>
                  )}
                </div>
                <dl className="grid gap-2 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="font-medium">Nama file</dt>
                    <dd className="break-all text-muted-foreground">{variant.fileName}</dd>
                  </div>
                  <div>
                    <dt className="font-medium">Dimensi</dt>
                    <dd className="text-muted-foreground">{variant.dimensions}</dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="font-medium">SHA-256</dt>
                    <dd className="break-all font-mono text-xs text-muted-foreground">
                      {variant.checksumSha256}
                    </dd>
                  </div>
                </dl>
                <div className="flex flex-wrap gap-2">
                  <Button asChild>
                    <Link href={variant.downloadPath} download>
                      <Download aria-hidden /> Unduh {variant.format.toUpperCase()}
                    </Link>
                  </Button>
                  {variant.driveUrl ? (
                    <Button asChild variant="outline">
                      <a href={variant.driveUrl} target="_blank" rel="noreferrer">
                        <ExternalLink aria-hidden /> Buka di Drive
                      </a>
                    </Button>
                  ) : null}
                  {variant.sourceUrl ? (
                    <Button asChild variant="ghost">
                      <a href={variant.sourceUrl} target="_blank" rel="noreferrer">
                        <ExternalLink aria-hidden /> File sumber resmi
                      </a>
                    </Button>
                  ) : null}
                </div>
              </CardContent>
            </Card>
          ))}
        </section>
      ) : null}

      {asset.colors ? (
        <section aria-label="Swatch warna" className="space-y-3">
          <h2 className="text-lg font-semibold">Swatch — klik untuk menyalin HEX</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {asset.colors.map((color) => (
              <PaletteSwatch key={color.hex} color={color} />
            ))}
          </div>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">CSS variables</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="overflow-x-auto rounded-md bg-muted p-3 font-mono text-sm">{`:root {\n  --ut-blue: #034694;\n  --ut-yellow: #FFDE00;\n}`}</pre>
            </CardContent>
          </Card>
        </section>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Metadata &amp; hak pakai</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-2 text-sm">
              {[
                ["Kategori", categoryLabel(asset.category)],
                ["Format/varian", asset.formats.length ? asset.formats.join(", ") : "—"],
                ["Versi", asset.version],
                ["Sumber", asset.source],
                ["Status hak pakai", asset.rightsStatus],
              ].map(([label, value]) => (
                <div key={label} className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
                  <dt className="w-36 shrink-0 font-medium">{label}</dt>
                  <dd className="text-muted-foreground">{value}</dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Aturan pakai</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
              {asset.usageRules.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
            <p className="pt-3 text-sm text-muted-foreground">
              Pekerjaan yang memakai aset ini belum dicatat di katalog.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

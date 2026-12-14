"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Check, Copy, Download, FileText, FolderOpen, Hourglass } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  categoryLabel,
  publicAssetPath,
  type Asset,
  type PaletteColor,
  type WorkItem,
} from "@/lib/data";

export function WorkCard({ work }: { work: WorkItem }) {
  return (
    <Card className="flex flex-col">
      <CardHeader>
        <div className="flex flex-wrap gap-1.5">
          <Badge>{categoryLabel(work.category)}</Badge>
          <Badge variant="accent">{work.status}</Badge>
        </div>
        <CardTitle className="pt-1 text-base">
          <Link href={`/pekerjaan/${work.slug}/`} className="hover:underline">
            {work.title}
          </Link>
        </CardTitle>
        <CardDescription>{work.dateLabel}</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 space-y-3">
        <p className="text-sm text-muted-foreground">{work.description}</p>
        <div className="flex flex-wrap gap-1.5">
          {work.outputs.map((output) => (
            <Badge key={output} variant="secondary">
              {output}
            </Badge>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          {work.files.filter((f) => f.stage === "mentah").length} file mentah ·{" "}
          {work.files.filter((f) => f.stage === "final").length} file final · format:{" "}
          {work.formats.join(", ")}
        </p>
      </CardContent>
      <CardFooter className="gap-2">
        <Button asChild size="sm">
          <Link href={`/pekerjaan/${work.slug}/`} aria-label={`Lihat detail pekerjaan ${work.title}`}>Lihat detail</Link>
        </Button>
        <Button asChild size="sm" variant="outline">
          <a href={work.driveUrl} target="_blank" rel="noreferrer" aria-label={`Buka folder Drive pekerjaan ${work.title} (tab baru)`}>
            <FolderOpen aria-hidden /> Drive
          </a>
        </Button>
      </CardFooter>
    </Card>
  );
}

export function AssetCard({ asset }: { asset: Asset }) {
  const waitingSource = asset.status === "menunggu-sumber";
  return (
    <Card className="flex flex-col">
      <CardHeader>
        <div className="flex flex-wrap gap-1.5">
          <Badge>{categoryLabel(asset.category)}</Badge>
          {waitingSource ? (
            <Badge variant="outline">
              <Hourglass className="mr-1 size-3" aria-hidden /> Menunggu sumber resmi/Afiq
            </Badge>
          ) : (
            <Badge variant="accent">Tersedia</Badge>
          )}
        </div>
        <CardTitle className="pt-1 text-base">
          <Link href={`/aset/${asset.slug}/`} className="hover:underline">
            {asset.name}
          </Link>
        </CardTitle>
        <CardDescription>{asset.rightsStatus}</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 space-y-3">
        {asset.variants?.[0] ? (
          <div className="flex h-44 items-center justify-center rounded-md border bg-white p-4">
            {asset.variants[0].thumbnailPath ||
            ["png", "jpg", "jpeg", "webp", "gif", "svg"].includes(asset.variants[0].format) ? (
              <Image
                src={publicAssetPath(asset.variants[0].thumbnailPath ?? asset.variants[0].downloadPath)}
                alt={`Thumbnail ${asset.name}`}
                width={384}
                height={384}
                sizes="384px"
                className="max-h-full w-auto object-contain"
              />
            ) : (
              <div className="text-center text-muted-foreground">
                <FileText className="mx-auto size-10" aria-hidden />
                <p className="mt-2 text-sm font-medium uppercase">{asset.variants[0].format}</p>
                <p className="text-xs">Preview visual tidak tersedia</p>
              </div>
            )}
          </div>
        ) : null}
        {asset.colors ? (
          <div className="flex gap-2" aria-label="Swatch palet UT">
            {asset.colors.map((color) => (
              <span
                key={color.hex}
                className="h-10 flex-1 rounded-md border"
                style={{ backgroundColor: color.hex }}
                title={`${color.name} ${color.hex}`}
              />
            ))}
          </div>
        ) : null}
        <p className="line-clamp-3 text-sm text-muted-foreground">{asset.description}</p>
      </CardContent>
      <CardFooter className="gap-2">
        <Button asChild size="sm" variant={waitingSource ? "outline" : "default"}>
          <Link href={`/aset/${asset.slug}/`} aria-label={`Lihat detail aset ${asset.name}`}>Lihat detail</Link>
        </Button>
        {asset.variants?.[0] ? (
          <Button asChild size="sm" variant="outline">
            <Link href={asset.variants[0].downloadPath} download aria-label={`Unduh ${asset.variants[0].format.toUpperCase()} ${asset.name}`}>
              <Download aria-hidden /> Unduh {asset.variants[0].format.toUpperCase()}
            </Link>
          </Button>
        ) : null}
      </CardFooter>
    </Card>
  );
}

export function PaletteSwatch({ color }: { color: PaletteColor }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(color.hex);
      setState("copied");
    } catch {
      setState("failed");
    }
    window.setTimeout(() => setState("idle"), 3000);
  };
  return (
    <>
    <button
      type="button"
      onClick={copy}
      className="w-full overflow-hidden rounded-lg border text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      aria-label={`Salin HEX ${color.name} ${color.hex}`}
    >
      <span className="block h-20" style={{ backgroundColor: color.hex }} />
      <span className="block space-y-0.5 bg-card p-3">
        <span className="flex items-center justify-between font-semibold">
          {color.name}
          {state === "copied" ? (
            <span aria-hidden className="inline-flex items-center gap-1 text-xs text-primary">
              <Check className="size-3.5" aria-hidden /> Tersalin
            </span>
          ) : state === "failed" ? (
            <span aria-hidden className="text-xs text-destructive">Gagal menyalin</span>
          ) : (
            <Copy className="size-3.5 text-muted-foreground" aria-hidden />
          )}
        </span>
        <span className="block font-mono text-sm">{color.hex}</span>
        <span className="block text-xs text-muted-foreground">
          {color.rgb} · {color.role}
        </span>
      </span>
    </button>
    {/* Live region di luar button: aria-label button menelan kontennya,
        jadi role=status di dalam button tidak diumumkan screen reader. */}
    <span role="status" className="sr-only">
      {state === "copied"
        ? `HEX ${color.name} ${color.hex} tersalin`
        : state === "failed"
          ? `Gagal menyalin HEX ${color.name}. Salin manual: ${color.hex}`
          : ""}
    </span>
    </>
  );
}

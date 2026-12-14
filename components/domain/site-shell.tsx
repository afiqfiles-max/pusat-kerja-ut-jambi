import Link from "next/link";
import { FlaskConical, FolderOpen } from "lucide-react";
import { DRIVE_PUBLIC_URL, snapshotMeta } from "@/lib/data";
import { SiteNav } from "@/components/domain/site-nav";

export function SpikeBanner() {
  return (
    <div className="bg-accent text-accent-foreground">
      <p className="mx-auto flex max-w-6xl items-start gap-2 px-4 py-2 text-xs font-medium sm:text-sm">
        <FlaskConical className="mt-0.5 size-4 shrink-0" aria-hidden />
        <span>
          MVP dengan data pekerjaan SPIKE (dummy) dari snapshot {snapshotMeta.generatedAt}.
          Bukan data pekerjaan UT nyata. Palet warna dan logo PNG UT sudah tersedia dari
          sumber resmi.
        </span>
      </p>
    </div>
  );
}

export function SiteHeader() {
  return (
    <header className="border-b bg-primary text-primary-foreground">
      <div className="mx-auto max-w-6xl px-4 py-4">
        <Link href="/" className="block">
          <span className="text-lg font-bold leading-tight sm:text-xl">
            Pusat Kerja UT Jambi
          </span>
          <span className="block text-xs opacity-90 sm:text-sm">
            Pekerjaan lintas format &amp; library aset berulang Universitas Terbuka Jambi
          </span>
        </Link>
        <SiteNav />
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-12 border-t bg-muted/50">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-muted-foreground">
        <p>
          Katalog publik tanpa login. File publik dibuka lewat Google Drive (Viewer).
          Upload publik masuk karantina dan tampil hanya setelah dicek Afiq/Utari.
        </p>
        <p className="flex flex-wrap gap-x-4 gap-y-1">
          <a
            href={DRIVE_PUBLIC_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-medium text-primary underline-offset-4 hover:underline"
          >
            <FolderOpen className="size-4" aria-hidden /> Folder Drive publik
          </a>
        </p>
      </div>
    </footer>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Download, FolderOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { categoryLabel, works, type FileRecord } from "@/lib/data";
import { formatBytes } from "@/lib/utils";

export function generateStaticParams() {
  // Next static export menolak array kosong. Sentinel ini tidak tertaut dari
  // UI dan halaman di bawah langsung notFound() bila slug-nya dibuka.
  return works.length > 0
    ? works.map((work) => ({ slug: work.slug }))
    : [{ slug: "__tanpa-pekerjaan__" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const work = works.find((w) => w.slug === slug);
  return { title: work ? `${work.title} — Pusat Kerja UT Jambi` : "Pekerjaan" };
}

function FileTable({ files, emptyLabel }: { files: FileRecord[]; emptyLabel: string }) {
  if (files.length === 0) {
    return (
      <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
        {emptyLabel}
      </p>
    );
  }
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>File</TableHead>
          <TableHead className="hidden sm:table-cell">Kategori</TableHead>
          <TableHead className="hidden sm:table-cell">Output</TableHead>
          <TableHead className="hidden md:table-cell">Ukuran</TableHead>
          <TableHead className="text-right">Drive</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {files.map((file) => (
          <TableRow key={file.id}>
            <TableCell>
              <span className="font-medium break-all">{file.title}</span>
              <span className="block text-xs break-all text-muted-foreground">
                {file.format.toUpperCase()} · {file.mimeType}
              </span>
            </TableCell>
            <TableCell className="hidden sm:table-cell">
              {categoryLabel(file.category)}
            </TableCell>
            <TableCell className="hidden whitespace-nowrap sm:table-cell">{file.output}</TableCell>
            <TableCell className="hidden whitespace-nowrap md:table-cell">
              {formatBytes(file.size)}
            </TableCell>
            <TableCell className="text-right whitespace-nowrap">
              <Button asChild size="sm" variant="outline">
                <a href={file.driveUrl} target="_blank" rel="noreferrer">
                  <Download aria-hidden /> Buka
                </a>
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export default async function PekerjaanDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const work = works.find((w) => w.slug === slug);
  if (!work) notFound();

  const mentah = work.files.filter((f) => f.stage === "mentah");
  const final = work.files.filter((f) => f.stage === "final");

  return (
    <div className="space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2">
        <Link href="/pekerjaan/">
          <ArrowLeft aria-hidden /> Semua pekerjaan
        </Link>
      </Button>

      <div className="space-y-3">
        <div className="flex flex-wrap gap-1.5">
          <Badge>{categoryLabel(work.category)}</Badge>
          <Badge variant="accent">{work.status}</Badge>
          <Badge variant="outline">{work.id}</Badge>
        </div>
        <h1 className="text-2xl font-bold leading-tight">{work.title}</h1>
        <p className="text-sm text-muted-foreground">{work.dateLabel}</p>
        <p className="max-w-3xl text-muted-foreground">{work.description}</p>
        <div className="flex flex-wrap gap-1.5">
          {work.outputs.map((output) => (
            <Badge key={output} variant="secondary">
              {output}
            </Badge>
          ))}
        </div>
        <Button asChild variant="outline">
          <a href={work.driveUrl} target="_blank" rel="noreferrer">
            <FolderOpen aria-hidden /> Buka folder Drive pekerjaan
          </a>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">File pekerjaan</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="final">
            <TabsList className="grid w-full grid-cols-2 sm:w-80">
              <TabsTrigger value="mentah">01-mentah ({mentah.length})</TabsTrigger>
              <TabsTrigger value="final">02-final ({final.length})</TabsTrigger>
            </TabsList>
            <TabsContent value="mentah" className="pt-3">
              <FileTable files={mentah} emptyLabel="Belum ada file mentah publik." />
            </TabsContent>
            <TabsContent value="final" className="pt-3">
              <FileTable files={final} emptyLabel="Belum ada file final publik." />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <p className="text-sm text-muted-foreground">
        Aset berulang yang dipakai, posting terkait, dan approval dicatat setelah
        pekerjaan ini dipublikasikan.
      </p>
    </div>
  );
}

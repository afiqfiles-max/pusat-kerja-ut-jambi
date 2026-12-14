import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { works } from "@/lib/data";

export const metadata: Metadata = { title: "Kalender — Pusat Kerja UT Jambi" };

export default function KalenderPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Kalender Kegiatan</h1>
        <p className="text-muted-foreground">
          Jadwal kegiatan dan posting manual. Tidak ada auto-posting dan tidak ada
          scheduler di sistem ini.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <CalendarDays className="size-4" aria-hidden /> Jadwal tercatat
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {works.map((work) => (
            <div
              key={work.id}
              className="flex flex-col gap-2 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-medium">{work.title}</p>
                <p className="text-sm text-muted-foreground">
                  {work.dateLabel}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="accent">{work.status}</Badge>
                <Button asChild size="sm" variant="outline">
                  <Link href={`/pekerjaan/${work.slug}/`} aria-label={`Detail pekerjaan ${work.title}`}>Detail</Link>
                </Button>
              </div>
            </div>
          ))}
          {works.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Belum ada jadwal kegiatan atau posting yang dicatat. Kalender terisi
              setelah pekerjaan nyata masuk katalog.
            </p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}

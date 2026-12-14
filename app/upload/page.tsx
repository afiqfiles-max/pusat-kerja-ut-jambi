import type { Metadata } from "next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UploadForm } from "@/components/domain/upload-form";

export const metadata: Metadata = { title: "Upload — Pusat Kerja UT Jambi" };

export default function UploadPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Upload ke Karantina</h1>
        <p className="text-muted-foreground">
          Siapa pun dapat upload tanpa akun. File masuk karantina terbatas, tidak
          langsung tampil publik, dan publik tidak dapat mengedit atau menghapus data
          yang sudah tampil. File tampil setelah validasi, klasifikasi, dan cek
          Afiq/Utari.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Form upload publik</CardTitle>
        </CardHeader>
        <CardContent>
          <UploadForm />
        </CardContent>
      </Card>
      <p className="text-sm text-muted-foreground">
        Maksimal 25 MB per file. Executable, script, HTML, SVG, dan Office bermakro
        ditolak; isi file dicek terhadap ekstensinya. Video atau file di atas 25 MB
        dikirim lewat Drive/chat ke Utari. File di karantina dicek manual (termasuk
        pemindaian virus) sebelum tampil publik.
      </p>
      <p className="text-sm text-muted-foreground">
        Jangan upload data mahasiswa/pegawai, dokumen internal rahasia, sertifikat
        bernama, release personal, atau kredensial lewat form publik ini.
      </p>
    </div>
  );
}

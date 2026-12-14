import type { Metadata } from "next";
import { SiteFooter, SiteHeader, SpikeBanner } from "@/components/domain/site-shell";
import "./globals.css";

export const metadata: Metadata = {
  // Default noindex; dibuka hanya bila build memakai SITE_INDEXING=index
  // setelah keputusan eksplisit Afiq.
  robots: process.env.SITE_INDEXING === "index"
    ? { index: true, follow: true }
    : { index: false, follow: false },
  title: "Pusat Kerja UT Jambi",
  description:
    "Katalog publik pekerjaan lintas format dan library aset berulang Universitas Terbuka Jambi.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="flex min-h-svh flex-col">
        <SpikeBanner />
        <SiteHeader />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}

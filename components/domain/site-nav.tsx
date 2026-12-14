"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/", label: "Beranda" },
  { href: "/pekerjaan/", label: "Pekerjaan" },
  { href: "/aset/", label: "Aset Berulang" },
  { href: "/panduan-brand/", label: "Panduan Brand" },
  { href: "/kalender/", label: "Kalender" },
  { href: "/rekap/", label: "Rekap" },
  { href: "/upload/", label: "Upload" },
];

export function SiteNav() {
  const pathname = usePathname() ?? "/";
  const isCurrent = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);
  return (
    <nav
      aria-label="Utama"
      className="mt-3 flex gap-1 overflow-x-auto pb-1 [mask-image:linear-gradient(to_right,black_calc(100%-2rem),transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:[mask-image:none]"
    >
      {NAV.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={isCurrent(item.href) ? "page" : undefined}
          className="whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent aria-[current=page]:bg-white/20 aria-[current=page]:underline aria-[current=page]:underline-offset-4"
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

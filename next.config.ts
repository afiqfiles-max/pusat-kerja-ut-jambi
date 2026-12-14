import type { NextConfig } from "next";

// basePath hanya untuk GitHub Pages project site
// (https://<user>.github.io/<repo>/): workflow mengisi BASE_PATH dari
// actions/configure-pages. Cloudflare Pages, custom domain, dan lokal
// memakai root, jadi BASE_PATH dikosongkan. Lihat DEPLOY.md.
function normalizeBasePath(raw: string | undefined): string {
  const value = (raw ?? "").trim();
  if (value === "" || value === "/") return "";
  const withSlash = value.startsWith("/") ? value : `/${value}`;
  const normalized = withSlash.replace(/\/+$/, "");
  if (!/^\/[A-Za-z0-9._~/-]+$/.test(normalized) || normalized.includes("..")) {
    throw new Error(`BASE_PATH tidak valid: ${JSON.stringify(raw)}`);
  }
  return normalized;
}

const basePath = normalizeBasePath(
  process.env.BASE_PATH ?? process.env.NEXT_PUBLIC_BASE_PATH,
);

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  images: { unoptimized: true },
  ...(basePath ? { basePath, assetPrefix: basePath } : {}),
};

export default nextConfig;

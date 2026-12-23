/** @type {import('next').NextConfig} */
const isExport = process.env.STATIC_EXPORT === "1";

const nextConfig = {
  reactStrictMode: true,
  // Playwright builds into its own folder so it never clobbers a running `next dev` (see playwright.config.ts)
  ...(process.env.NEXT_DIST_DIR ? { distDir: process.env.NEXT_DIST_DIR } : {}),
  trailingSlash: true,
  // Product photos are pre-optimised to AVIF + WebP at build-content time
  // (see /public/images/products and src/components/Photo.tsx), so the
  // Next image optimiser is not needed and the site can be exported statically.
  images: { unoptimized: true },
  ...(isExport ? { output: "export" } : {}),
  env: {
    NEXT_PUBLIC_AVIF: process.env.NO_AVIF === "1" ? "0" : "1",
  },
  async headers() {
    if (isExport) return [];
    return [
      {
        source: "/images/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;

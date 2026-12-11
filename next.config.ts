import type { NextConfig } from "next";

/**
 * Два режима сборки (см. doc/deployment.md):
 *
 * 1. Node-режим (по умолчанию): API-роуты работают, output — standalone.
 *    `npm run build`
 *
 * 2. Режим статического экспорта для shared-хостинга с PHP:
 *    `npm run build:static` (задаёт EXPORT_MODE=1 и убирает API-роуты).
 *    В `out/` появляются чистые HTML/CSS/JS + robots.txt + sitemap.xml —
 *    их загружают на хостинг вместе с chat.php и .htaccess из папки deploy/.
 */
const isExport = process.env.EXPORT_MODE === "1";

const nextConfig: NextConfig = {
  ...(isExport ? { output: "export" as const } : { output: "standalone" as const }),
  /* В статическом экспорте картинки не оптимизируются на сервере */
  images: isExport ? { unoptimized: true } : undefined,
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  allowedDevOrigins: ["*.space-z.ai"],
};

export default nextConfig;

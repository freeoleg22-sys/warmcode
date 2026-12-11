import type { MetadataRoute } from "next";

/* robots.txt для статического экспорта: генерируется при сборке.
   Адрес сайта задаётся в .env (NEXT_PUBLIC_SITE_URL). */
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://warm-code.studio";

/* Обязательно для output: "export" — роут собирается статически */
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}

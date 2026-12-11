import type { MetadataRoute } from "next";

/* Карта сайта для статического экспорта: /sitemap.xml генерируется при сборке.
   Адрес сайта задаётся в .env (NEXT_PUBLIC_SITE_URL). */
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://warm-code.studio";

/* Обязательно для output: "export" — роут собирается статически */
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  return [
    {
      url: `${SITE_URL}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}

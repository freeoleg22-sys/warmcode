import type { Metadata } from "next";
import { Geist_Mono, Manrope, Unbounded } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "@/components/theme-provider";
import { Analytics } from "@/components/landing/Analytics";

/* Публичный адрес сайта — задаётся в .env (NEXT_PUBLIC_SITE_URL) */
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://warm-code.studio";

/* Шрифты подключены через Google Fonts — Next.js скачивает и хостит их сам */
const unbounded = Unbounded({
  subsets: ["cyrillic", "latin"],
  display: "swap",
  variable: "--font-unbounded",
});

const manrope = Manrope({
  subsets: ["cyrillic", "latin"],
  display: "swap",
  variable: "--font-manrope",
});

const geistMono = Geist_Mono({
  subsets: ["latin", "latin-ext"],
  display: "swap",
  variable: "--font-geist-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Тёплый Код — сайты, MAX-приложения и ИИ-боты для бизнеса",
  description:
    "Разрабатываем сайты, мини-приложения MAX и ИИ чат-ботов для частных клиник, трансфера, гостеприимства, клининга и сервисного бизнеса. Личный кабинет и мини-CRM на тарифе «Бизнес». ИП Колупанов Олег Алексеевич, Барнаул. Работаем по договору по всей России.",
  keywords: [
    "веб-студия",
    "разработка сайтов",
    "Барнаул",
    "лендинг",
    "мини-приложения MAX",
    "мини-CRM",
    "личный кабинет",
    "база данных клиентов",
    "ИИ-боты",
    "ИИ чат-бот",
    "сайт для клиники",
    "сайт для трансфера",
    "сайт для отеля",
    "сайт для клининга",
    "Тёплый Код",
  ],
  authors: [{ name: "Колупанов Олег Алексеевич" }],
  alternates: { canonical: "/" },
  /* Верификация в вебмастерах: значения задаются в .env (NEXT_PUBLIC_*_VERIFICATION) */
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION?.trim() || undefined,
    yandex: process.env.NEXT_PUBLIC_YANDEX_VERIFICATION?.trim() || undefined,
    other: process.env.NEXT_PUBLIC_2GIS_VERIFICATION?.trim()
      ? { "2gis-verification": process.env.NEXT_PUBLIC_2GIS_VERIFICATION.trim() }
      : undefined,
  },
  openGraph: {
    title: "Тёплый Код — сайты, MAX-приложения и ИИ-боты для бизнеса",
    description:
      "Сайты, мини-приложения MAX, единая база клиентов и мини-CRM для клиник, трансфера, гостеприимства и клининга. Код, который греет бизнес.",
    siteName: "Тёплый Код",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body
        className={`${unbounded.variable} ${manrope.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange={false}
        >
          {children}
          <Toaster />
          {/* Счётчики подключаются только если заданы ID в .env */}
          <Analytics />
        </ThemeProvider>
      </body>
    </html>
  );
}

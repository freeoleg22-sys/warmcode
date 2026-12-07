import type { Metadata } from "next";
import { Geist_Mono, Manrope, Unbounded } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "@/components/theme-provider";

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
  title: "Тёплый Код — сайты, MAX-приложения и ИИ-боты для бизнеса",
  description:
    "Разрабатываем сайты, мини-приложения MAX и ИИ чат-ботов для частных клиник, трансфера, гостеприимства, клининга и сервисного бизнеса. ИП Колупанов Олег Алексеевич, Барнаул. Работаем по договору по всей России.",
  keywords: [
    "веб-студия",
    "разработка сайтов",
    "Барнаул",
    "лендинг",
    "мини-приложения MAX",
    "ИИ-боты",
    "ИИ чат-бот",
    "сайт для клиники",
    "сайт для трансфера",
    "сайт для отеля",
    "сайт для клининга",
    "Тёплый Код",
  ],
  authors: [{ name: "Колупанов Олег Алексеевич" }],
  openGraph: {
    title: "Тёплый Код — сайты, MAX-приложения и ИИ-боты для бизнеса",
    description:
      "Сайты, мини-приложения MAX и ИИ чат-боты для клиник, трансфера, гостеприимства и клининга. Код, который греет бизнес.",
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
        </ThemeProvider>
      </body>
    </html>
  );
}

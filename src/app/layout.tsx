import type { Metadata, Viewport } from "next";
import "@fontsource-variable/nunito";
import "@fontsource-variable/baloo-bhaijaan-2";
import "./globals.css";
import { Providers } from "@/components/Providers";

export const metadata: Metadata = {
  title: { default: "Turkish Academy — Learn Turkish from A1", template: "%s · Turkish Academy" },
  description:
    "An immersive Turkish course for Arabic and English speakers: real A1 lessons, native-language grammar explanations, audio on every word, spaced repetition and real-life conversations.",
  keywords: ["learn Turkish", "Turkish course", "تعلم اللغة التركية", "Türkçe öğren", "Turkish for Arabic speakers", "A1 Turkish"],
  applicationName: "Turkish Academy",
  appleWebApp: { capable: true, title: "Turkish Academy", statusBarStyle: "default" },
  openGraph: { title: "Turkish Academy", description: "Learn Turkish from zero with interactive lessons, audio and real-life scenarios.", type: "website" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbf7f0" },
    { media: "(prefers-color-scheme: dark)", color: "#091022" },
  ],
};

/** Applies the saved theme, language and direction before first paint (no flash). */
const boot = `(function(){try{var s=JSON.parse(localStorage.getItem('turkish-academy-v1')||'{}').state||{};var p=s.prefs||{};var l=p.locale||'en';var t=p.theme||'system';var d=t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);var e=document.documentElement;e.lang=l;e.dir=l==='ar'?'rtl':'ltr';e.dataset.theme=d?'dark':'light';}catch(_){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body className="min-h-dvh">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

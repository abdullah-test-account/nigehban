import type { Metadata } from "next";
import "./globals.css";
import { ToastProvider } from "@/components/ui/toast";
import { LanguageProvider } from "@/lib/i18n";
import { ThemeProvider } from "@/lib/theme";

export const metadata: Metadata = {
  title: "Nigehban: Pakistan's AI Legal Assistant",
  description: "Multi-agent RAG-based legal assistance for Pakistani law, with prompt injection detection and verified answers. Available in English and Urdu.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&family=Noto+Nastaliq+Urdu:wght@400;600;700&family=Noto+Naskh+Arabic:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body>
        <LanguageProvider>
          <ThemeProvider>
            <ToastProvider>{children}</ToastProvider>
          </ThemeProvider>
        </LanguageProvider>
        {/* Boot script: language/direction, dark mode and accent theme are
            applied before paint so the first render never flashes the
            defaults. Theme ids are validated against the curated list. */}
        <script dangerouslySetInnerHTML={{ __html: `try{var l=(new URLSearchParams(location.search).get('lang'))||localStorage.getItem('nigehban-language')||'en';if(l==='ur'){document.documentElement.lang='ur';document.documentElement.dir='rtl';document.documentElement.classList.add('lang-ur')}if(JSON.parse(localStorage.getItem('nigehban-settings')||'{}').dark){document.documentElement.classList.add('dark')}var th=localStorage.getItem('nigehban-theme-color')||'emerald';if(['emerald','cobalt','violet','teal','gold','crimson','slate','rose'].indexOf(th)>=0){document.documentElement.dataset.theme=th}}catch(e){}` }} />
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import "./globals.css";
import { ToastProvider } from "@/components/ui/toast";
import { LanguageProvider } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "MeraHaq — Pakistan's AI Legal Assistant",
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
          <ToastProvider>{children}</ToastProvider>
        </LanguageProvider>
        <script dangerouslySetInnerHTML={{ __html: `try{var l=(new URLSearchParams(location.search).get('lang'))||localStorage.getItem('merahaq-language')||'en';if(l==='ur'){document.documentElement.lang='ur';document.documentElement.dir='rtl';document.documentElement.classList.add('lang-ur')}if(JSON.parse(localStorage.getItem('merahaq-settings')||'{}').dark){document.documentElement.classList.add('dark')}}catch(e){}` }} />
      </body>
    </html>
  );
}

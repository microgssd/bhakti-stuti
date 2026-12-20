import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import SiteHeader from "@/components/SiteHeader";
import AppNudge from "@/components/AppNudge";
import LanguageGate from "@/components/LanguageGate";
import TempleIntro from "@/components/TempleIntro";
import BhajanPlayerProvider from "@/components/BhajanPlayer";
import Link from "next/link";
import MemberPitch from "@/components/MemberPitch";
import MobileTabBar from "@/components/MobileTabBar";
import { LANGS, isLang, t } from "@/lib/i18n";
import { acc } from "@/lib/i18n-account";
import { sevaT } from "@/lib/i18n-seva";

export const metadata: Metadata = {
  title: { default: "Bhakti-Stuti — Gita, Ramayana, Mahabharata, Ekadashi & Shree AI", template: "%s · Bhakti-Stuti" },
  description: "Read the Bhagavad Gita, Ramayana and Mahabharata, find Ekadashi dates for your city, Vastu guidance, and ask Shree AI — in English, Hindi and Bangla.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0e0e0e" };

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

const FONTS =
  "https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;700;900&family=Cormorant+SC:wght@500;600;700&family=Cormorant+Garamond:ital,wght@0,500;1,500&family=Martel:wght@600;700&family=Rozha+One&family=Lora:ital,wght@0,400;0,500;1,400&family=JetBrains+Mono:wght@400;500&family=Tiro+Devanagari+Sanskrit:ital@0;1&family=Tiro+Bangla:ital@0;1&family=Noto+Sans+Devanagari:wght@400;500;700&family=Noto+Sans+Bengali:wght@400;500;700&family=Noto+Serif+Bengali:wght@400;600&display=swap";

export default function LangLayout({ children, params }: { children: React.ReactNode; params: { lang: string } }) {
  if (!isLang(params.lang)) notFound();
  const lang = params.lang;
  return (
    <html lang={lang} translate="no" className="notranslate" suppressHydrationWarning>
      <head>
        {/* The site is already in EN/HI/BN: stop Chrome auto-translating it (it was turning Hindi pages into English). */}
        <meta name="google" content="notranslate" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href={FONTS} />
        <link rel="preload" as="image" href="/intro/frame.webp" />
        <link rel="preload" as="image" href="/intro/door-left.webp" />
        <link rel="preload" as="image" href="/intro/door-right.webp" />
        <script dangerouslySetInnerHTML={{ __html: `try{var g=localStorage.getItem("bhakti-gita-script");if(g==="deva"||g==="beng"||g==="latn")document.documentElement.dataset.gs=g}catch(e){}` }} />
        <script dangerouslySetInnerHTML={{ __html: `try{if(sessionStorage.getItem("bhakti-intro-seen"))document.documentElement.classList.add("intro-seen")}catch(e){}` }} />
        {/* Day/night before the first paint, so there is no white flash: saved choice, else the device setting. */}
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem("bhakti-theme");if(t!=="night"&&t!=="day")t=matchMedia("(prefers-color-scheme: dark)").matches?"night":"day";document.documentElement.dataset.theme=t;if(t==="night"){var m=document.querySelector('meta[name="theme-color"]');m&&m.setAttribute("content","#150b09")}}catch(e){}` }} />
      </head>
      <body>
        <SiteHeader lang={lang} />
        <AppNudge lang={lang} bar />
        <div className="toran" aria-hidden="true" />
        <LanguageGate lang={lang} />
        <TempleIntro skipLabel={t(lang).misc.skip} />
        <BhajanPlayerProvider lang={lang}>
          <main>{children}</main>
          <MemberPitch lang={lang} />
          <footer className="site-footer">
            <div className="wrap">
              <p className="foot-mission">
                <span aria-hidden="true">🪔</span> {sevaT(lang).footer}{" "}
                <Link href={`/${lang}/seva`}>{sevaT(lang).footerLink} →</Link>
              </p>
              {t(lang).footer.sources}
              <div className="foot-links">
                <Link href={`/${lang}/membership`}>{acc(lang).becomeMember}</Link>
                <Link href={`/${lang}/seva`}>{sevaT(lang).footerLink}</Link>
                <Link href={`/${lang}/privacy`}>{acc(lang).privacy}</Link>
              </div>
            </div>
          </footer>
          <MobileTabBar lang={lang} />
        </BhajanPlayerProvider>
      </body>
    </html>
  );
}

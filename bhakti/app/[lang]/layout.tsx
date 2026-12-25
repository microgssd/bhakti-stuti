import GitaAudioProvider from "@/components/gita/GitaAudio";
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
import { LANGS, isLang, t, type Lang } from "@/lib/i18n";
import { SITE_URL, SITE_NAME, OG_LOCALE, abs } from "@/lib/site";
import JsonLd from "@/components/seo/JsonLd";
import Analytics from "@/components/seo/Analytics";
import { acc } from "@/lib/i18n-account";
import { sevaT } from "@/lib/i18n-seva";
import { joinWords } from "@/lib/app-only";
import { SHOW } from "@/lib/switches";
const SITE_COPY: Record<"en" | "hi" | "bn", { title: string; desc: string }> = {
  en: { title: "Bhakti-Stuti — Bhagavad Gita, Ramayana, Mahabharata, Ekadashi & Shree AI", desc: "Read the Bhagavad Gita verse by verse with meaning, the Ramayana, Mahabharata and Chanakya Niti, find Ekadashi and Purnima dates for your city, and ask Shree AI — in English, Hindi and Bangla." },
  hi: { title: "भक्ति-स्तुति — भगवद्गीता, रामायण, महाभारत, एकादशी और श्री AI", desc: "भगवद्गीता के हर श्लोक का अर्थ, रामायण, महाभारत और चाणक्य नीति पढ़ें, अपने शहर की एकादशी व पूर्णिमा तिथि जानें और श्री AI से पूछें — हिंदी, अंग्रेज़ी और बांग्ला में।" },
  bn: { title: "ভক্তি-স্তুতি — ভগবদ্গীতা, রামায়ণ, মহাভারত, একাদশী ও শ্রী AI", desc: "ভগবদ্গীতার প্রতিটি শ্লোকের অর্থ, রামায়ণ, মহাভারত ও চাণক্য নীতি পড়ুন, আপনার শহরের একাদশী ও পূর্ণিমার তিথি জানুন এবং শ্রী AI-কে জিজ্ঞেস করুন — বাংলা, হিন্দি ও ইংরেজিতে।" },
};

export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const c = SITE_COPY[lang];
  const verify: Metadata["verification"] = {};
  if (process.env.NEXT_PUBLIC_GSC_VERIFICATION) verify.google = process.env.NEXT_PUBLIC_GSC_VERIFICATION;
  if (process.env.NEXT_PUBLIC_BING_VERIFICATION) verify.other = { "msvalidate.01": process.env.NEXT_PUBLIC_BING_VERIFICATION };
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: c.title, template: `%s · ${lang === "en" ? "Bhakti-Stuti" : lang === "hi" ? "भक्ति-स्तुति" : "ভক্তি-স্তুতি"}` },
    description: c.desc,
    applicationName: SITE_NAME,
    openGraph: { type: "website", siteName: SITE_NAME, locale: OG_LOCALE[lang], title: c.title, description: c.desc, images: [{ url: abs("/og/default.jpg"), width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title: c.title, description: c.desc, images: [abs("/og/default.jpg")] },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
    verification: verify,
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0e0e0e" };

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

const FONTS =
  "https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;700;900&family=Cormorant+SC:wght@500;600;700&family=Cormorant+Garamond:ital,wght@0,500;0,700;1,500&family=Martel:wght@600;700&family=Rozha+One&family=Lora:ital,wght@0,400;0,500;1,400&family=JetBrains+Mono:wght@400;500&family=Tiro+Devanagari+Sanskrit:ital@0;1&family=Tiro+Bangla:ital@0;1&family=Noto+Sans+Devanagari:wght@400;500;700&family=Noto+Sans+Bengali:wght@400;500;700&family=Noto+Serif+Bengali:wght@400;600&display=swap";

export default async function LangLayout(props: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const params = await props.params;

  const {
    children
  } = props;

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
        <JsonLd data={[
          { "@context": "https://schema.org", "@type": "WebSite", "@id": abs("/#website"), url: abs(`/${lang}`), name: SITE_NAME, alternateName: ["भक्ति-स्तुति", "ভক্তি-স্তুতি", "Bhakti Stuti"], inLanguage: lang, publisher: { "@id": abs("/#org") } },
          { "@context": "https://schema.org", "@type": "Organization", "@id": abs("/#org"), name: SITE_NAME, url: SITE_URL, logo: abs("/og/logo-512.png") },
        ]} />
        <SiteHeader lang={lang} />
        <AppNudge lang={lang} bar />
        <div className="toran" aria-hidden="true" />
        <LanguageGate lang={lang} />
        <TempleIntro skipLabel={t(lang).misc.skip} />
        <BhajanPlayerProvider lang={lang}>
          <GitaAudioProvider lang={lang}><main>{children}</main></GitaAudioProvider>
          <MemberPitch lang={lang} />
          <footer className="site-footer">
            <div className="wrap">
              {SHOW.seva && <p className="foot-mission">
                <span aria-hidden="true">🪔</span> {sevaT(lang).footer}{" "}
                <Link href={`/${lang}/seva`}>{sevaT(lang).footerLink} →</Link>
              </p>}
              {t(lang).footer.sources}
              <div className="foot-links">
                <Link href={`/${lang}/membership`}>{joinWords(lang, acc(lang).becomeMember)}</Link>
                {SHOW.seva && <Link href={`/${lang}/seva`}>{sevaT(lang).footerLink}</Link>}
                <Link href={`/${lang}/privacy`}>{acc(lang).privacy}</Link>
              </div>
            </div>
          </footer>
          <MobileTabBar lang={lang} />
        </BhajanPlayerProvider>
        <Analytics />
      </body>
    </html>
  );
}

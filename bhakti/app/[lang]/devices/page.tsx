import type { Metadata } from "next";
import { isLang, type Lang } from "@/lib/i18n";
import DeviceManager from "@/components/DeviceManager";

export const metadata: Metadata = { title: "Your devices", robots: { index: false } };

export default function DevicesPage({ params, searchParams }: { params: { lang: string }; searchParams: { next?: string } }) {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const next = searchParams.next && searchParams.next.startsWith("/") && !searchParams.next.startsWith("//") ? searchParams.next : `/${lang}`;
  return (
    <div className="wrap" style={{ paddingBottom: 56 }}>
      <DeviceManager lang={lang} next={next} />
    </div>
  );
}

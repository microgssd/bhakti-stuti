import type { Metadata } from "next";
import { isLang, type Lang } from "@/lib/i18n";
import DeviceManager from "@/components/DeviceManager";

export const metadata: Metadata = { title: "Your devices", robots: { index: false } };

export default async function DevicesPage(
  props: { params: Promise<{ lang: string }>; searchParams: Promise<{ next?: string }> }
) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const next = searchParams.next && searchParams.next.startsWith("/") && !searchParams.next.startsWith("//") ? searchParams.next : `/${lang}`;
  return (
    <div className="wrap" style={{ paddingBottom: 56 }}>
      <DeviceManager lang={lang} next={next} />
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { authEnabled } from "@/lib/supabase/server";
import { isLang, type Lang } from "@/lib/i18n";
import AudioAdmin from "@/components/admin/AudioAdmin";

export const metadata: Metadata = { title: "Admin · Audio", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminAudioPage({ params }: { params: { lang: string } }) {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  if (!authEnabled() || !(await requireAdmin())) notFound();
  return (
    <div className="wrap" style={{ paddingBottom: 48 }}>
      <header className="page-top">
        <span className="label">ADMIN · <Link href={`/${lang}/admin`}>Users</Link> · <Link href={`/${lang}/admin/pdfs`}>PDF books</Link> · <Link href={`/${lang}/admin/orders`}>Orders</Link> · <Link href={`/${lang}/admin/app`}>App</Link> · Audio · <Link href={`/${lang}/admin/stories`}>Stories</Link></span>
        <h1>Gita audio</h1>
        <p>Choose the audio zip as it is; do not unzip it. When every file is uploaded, the play buttons appear on the website and in the app.</p>
      </header>
      <AudioAdmin lang={lang} />
    </div>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import VideoAdmin from "@/components/admin/VideoAdmin";
import { requireAdmin } from "@/lib/admin";
import { isLang } from "@/lib/i18n";
import { authEnabled } from "@/lib/supabase/server";
import { allTutorials } from "@/lib/tutorials";

export const metadata: Metadata = { title: "Admin · Videos", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminVideosPage(props: { params: Promise<{ lang: string }> }) {
  const params = await props.params;
  if (!authEnabled() || !(await requireAdmin())) notFound();
  const list = await allTutorials().catch((e) => (e as Error).message);
  return (
    <div className="wrap" style={{ paddingBottom: 48 }}>
      <header className="page-top">
        <h1>Videos</h1>
        <p>Paste the YouTube link for each language and press Save. A new link replaces the old one on the website and in the mobile app.</p>
      </header>
      {typeof list === "string" ? <p className="notice err-notice">The database did not answer: {list}</p> : <VideoAdmin list={list} lang={isLang(params.lang) ? params.lang : "en"} />}
    </div>
  );
}

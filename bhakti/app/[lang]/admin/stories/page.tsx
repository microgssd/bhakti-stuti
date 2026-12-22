import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { authEnabled } from "@/lib/supabase/server";
import { adminStories, KATHA_GROUPS } from "@/lib/katha";
import { artUrl } from "@/lib/content";
import { isLang, type Lang } from "@/lib/i18n";
import StoryAdmin from "@/components/admin/StoryAdmin";

export const metadata: Metadata = { title: "Admin · Stories", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminStoriesPage({ params }: { params: { lang: string } }) {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  if (!authEnabled() || !(await requireAdmin())) notFound();
  const stories = await adminStories();
  const artBase = artUrl("x").replace(/\/x(\?.*)?$/, "");
  return (
    <div className="wrap" style={{ paddingBottom: 48 }}>
      <header className="page-top">
        <span className="label">ADMIN · <Link href={`/${lang}/admin`}>Users</Link> · <Link href={`/${lang}/admin/pdfs`}>PDF books</Link> · <Link href={`/${lang}/admin/orders`}>Orders</Link> · <Link href={`/${lang}/admin/app`}>App</Link> · <Link href={`/${lang}/admin/audio`}>Audio</Link> · Stories</span>
        <h1>Stories (Katha)</h1>
        <p>Fix a word, change a picture, reorder pages, add a new story, hide one or delete it — in English, Hindi and Bengali. Saved changes appear on the site within a few seconds.</p>
      </header>
      {stories.length === 0 && <p className="notice">No stories in the database yet. Load the 32 ready-made stories with <code>npm run seed:katha</code>, or click “New story”.</p>}
      <StoryAdmin stories={stories} groups={KATHA_GROUPS} artBase={artBase} />
    </div>
  );
}

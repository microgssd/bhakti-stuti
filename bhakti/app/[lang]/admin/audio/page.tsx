import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { AUDIO_BOOKS, findShelf, type AudioBook } from "@/lib/audio-books";
import { authEnabled } from "@/lib/supabase/server";
import { isLang, type Lang } from "@/lib/i18n";

export const metadata: Metadata = { title: "Admin · Audio", robots: { index: false } };
export const dynamic = "force-dynamic";

const NAMES: Record<AudioBook, [string, string]> = { gita: ["Bhagavad Gita", "gita/1"], chanakya: ["Chanakya Niti", "chanakya/1"] };

/** The recordings are uploaded in Cloudflare Pages, not here; this page shows whether the site can find them. */
export default async function AdminAudioPage(props: { params: Promise<{ lang: string }> }) {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  if (!authEnabled() || !(await requireAdmin())) notFound();
  const books = await Promise.all((Object.keys(NAMES) as AudioBook[]).map(async (id) => ({ id, ...AUDIO_BOOKS[id], ...(await findShelf(id)) })));
  return (
    <div className="wrap" style={{ paddingBottom: 48 }}>
      <header className="page-top">
        <h1>Audio</h1>
        <p>The recordings are on Cloudflare Pages. Everyone can listen as often as they like, and it uses no Supabase downloads.</p>
      </header>
      <div className="adm-grid adm-g2">
        {books.map((b) => {
          const have = b.shelf ? Object.keys(b.shelf.t).length : 0, ok = have === b.count;
          return (
            <section className="adm-card" key={b.id}>
              <div className="adm-row"><h2>{NAMES[b.id][0]}</h2><span className={`pill ${ok ? "on" : ""}`}>{ok ? "Working" : b.shelf ? "Incomplete" : "Not found"}</span></div>
              <p>{b.shelf ? <>{have} of {b.count} recordings at <a href={`${b.shelf.base}/ready.json`} style={{ overflowWrap: "anywhere" }}>{b.shelf.base}</a></> : b.problem}</p>
              {b.shelf ? <p><Link href={`/${lang}/${NAMES[b.id][1]}`}>Listen to Chapter 1 →</Link></p> : (
                <ol style={{ paddingLeft: 20, lineHeight: 1.7 }}>
                  <li>In Cloudflare, make a Pages project and drop in <b>bhakti-{b.id}-audio.zip</b>, without unzipping it.</li>
                  <li>In Vercel, add <b>{b.env}</b> with the address Cloudflare gives you, ending in .pages.dev.</li>
                  <li>Redeploy the website, then open this page again.</li>
                </ol>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { authEnabled, currentUser, getProfile } from "@/lib/supabase/server";
import { PDF_LANG_NAMES, coverUrl, pickName, preferredFile } from "@/lib/pdf-shop";
import { libraryFor } from "@/lib/books";
import { isLang, type Lang } from "@/lib/i18n";
import { booksT } from "@/lib/i18n-books";
import BookCard, { type BookCardData } from "@/components/books/BookCard";

export const metadata: Metadata = { title: "My books", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const LOCALE: Record<Lang, string> = { en: "en-IN", hi: "hi-IN", bn: "bn-IN" };

/** Every book this account can open — bought on the website or in the app, or included with membership. */
export default async function MyBooksPage(props: { params: Promise<{ lang: string }> }) {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const s = booksT(lang);
  if (!authEnabled()) redirect(`/${lang}/shop`);
  const user = await currentUser();
  if (!user) redirect(`/${lang}/membership`);
  const lib = await libraryFor(user, await getProfile(user.id));
  const day = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString(LOCALE[lang], { day: "numeric", month: "short", timeZone: "Asia/Kolkata" }) : "");
  const cards: { b: BookCardData; initial: string }[] = lib.map((x) => ({
    initial: preferredFile(x.book, lang)?.lang ?? x.book.files[0]?.lang ?? "en",
    b: {
      slug: x.book.slug,
      title: pickName(x.book.name, lang),
      cover: coverUrl(x.book.cover_path),
      editions: x.book.files.map((f) => ({ code: f.lang, name: f.label || PDF_LANG_NAMES[f.lang] || f.lang })),
      badge: x.access === "bought"
        ? { kind: x.boughtIn === "app" ? "app" : "web", text: x.boughtIn === "app" ? s.boughtApp(day(x.boughtAt)) : s.boughtWeb(day(x.boughtAt)) }
        : x.access === "member" ? { kind: "member", text: s.member } : { kind: "admin", text: s.admin },
      note: x.access === "member" ? s.whileMember : x.downloadsLeft === Infinity ? "" : x.downloadsLeft > 0 ? s.left(x.downloadsLeft) : s.noneLeft,
      canDownload: x.downloadsLeft > 0,
    },
  }));
  return (
    <div className="wrap mb-page">
      <header className="page-top">
        <span className="label">✦ {s.eyebrow}</span>
        <h1>{s.title}</h1>
        <p className="lead">{s.sub}</p>
        <span className="mb-sync mono">⟳ {s.sync}</span>
      </header>
      {cards.length === 0 ? (
        <p className="notice" style={{ margin: "24px 0" }}>{s.empty} <Link href={`/${lang}/shop`}>{s.browse} →</Link></p>
      ) : (
        <div className="mb-grid">{cards.map(({ b, initial }) => <BookCard key={b.slug} b={b} lang={lang} initial={initial} />)}</div>
      )}
    </div>
  );
}

import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { authEnabled, currentUser, getProfile } from "@/lib/supabase/server";
import { PDF_LANG_NAMES, pickName, preferredFile } from "@/lib/pdf-shop";
import { libraryFor } from "@/lib/books";
import { isLang, type Lang } from "@/lib/i18n";
import BookReader from "@/components/books/BookReader";

export const metadata: Metadata = { title: "Reader", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/** The in-browser reader. Opens only for a book in this account's library (the file route checks again). */
export default async function ReadBookPage(
  props: { params: Promise<{ lang: string; slug: string }>; searchParams: Promise<{ ed?: string }> }
) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  if (!authEnabled()) redirect(`/${lang}/shop`);
  const user = await currentUser();
  if (!user) redirect(`/${lang}/membership`);
  if (!/^[a-z0-9-]{1,80}$/.test(params.slug)) notFound();
  const entry = (await libraryFor(user, await getProfile(user.id))).find((b) => b.book.slug === params.slug);
  if (!entry) redirect(`/${lang}/shop`);
  const files = entry.book.files;
  const ed = files.some((f) => f.lang === searchParams.ed) ? searchParams.ed! : preferredFile(entry.book, lang)?.lang ?? files[0]?.lang ?? "en";
  return (
    <div className="wrap br-wrap">
      <BookReader slug={entry.book.slug} title={pickName(entry.book.name, lang)} lang={lang} initial={ed}
        editions={files.map((f) => ({ code: f.lang, name: f.label || PDF_LANG_NAMES[f.lang] || f.lang }))} canDownload={entry.downloadsLeft > 0} />
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { isLang, type Lang } from "@/lib/i18n";
import { pt } from "@/lib/i18n-practice";
import { currentMember } from "@/lib/member";
import { japaInit } from "@/lib/practice-data";
import JapaCounter from "@/components/practice/JapaCounter";

export const metadata: Metadata = { title: "Japa counter · 108 mala", description: "A simple tap counter for japa: choose a mantra, tap for each repetition, 108 beads to a mala." };
export const dynamic = "force-dynamic";

/** Free for everyone on this device; members keep counts, streak and lifetime total in their account (up to 3 devices). */
export default async function JapaPage({ params }: { params: { lang: string } }) {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const p = pt(lang);
  const m = await currentMember();
  const init = m ? await japaInit(m.user.id) : null;
  return (
    <div className="wrap" style={{ paddingBottom: 56 }}>
      <header className="page-top">
        <span className="label">{m ? <Link href={`/${lang}/practice`}>{p.myPractice}</Link> : p.japa}</span>
        <h1>{p.japa}</h1>
        <p>{p.japaSub}</p>
      </header>
      <JapaCounter lang={lang} member={Boolean(m)} init={init} />
    </div>
  );
}

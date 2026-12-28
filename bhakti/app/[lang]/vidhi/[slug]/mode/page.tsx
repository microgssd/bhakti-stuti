import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLang, type Lang } from "@/lib/i18n";
import { vt } from "@/lib/i18n-vidhi";
import { stepsOf, vidhiBySlug } from "@/lib/vidhi";
import { L } from "@/lib/vidhi/types";
import { mantraFor } from "@/lib/vidhi/translit";
import { currentMember } from "@/lib/member";
import PujaMode from "@/components/vidhi/PujaMode";
import { MemberLocked } from "@/components/practice/MemberLocked";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false } };

const VOICE: Record<Lang, string> = { en: "en-IN", hi: "hi-IN", bn: "bn-IN" };

/** Members: the vidhi as a step-by-step, full-screen guide. Checked on the server. */
export default async function PujaModePage(props: { params: Promise<{ lang: string; slug: string }> }) {
  const params = await props.params;
  const v = vidhiBySlug(params.slug);
  if (!v) notFound();
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const t = vt(lang);
  const back = `/${lang}/vidhi/${v.slug}`;
  if (!(await currentMember())) {
    return (
      <div className="wrap" style={{ paddingBottom: 56 }}>
        <h1>{t.pujaMode}</h1>
        <p>{t.lockedMode} {t.pujaModeText}</p>
        <MemberLocked lang={lang} />
        <Link href={back}>← {t.seeVidhi}</Link>
      </div>
    );
  }
  const steps = stepsOf(v, lang).map((s) => {
    const m = s.mantra ? mantraFor(s.mantra, lang) : null;
    return { title: s.title, body: s.body, main: m?.main, sub: m?.sub };
  });
  const main = mantraFor(v.mantra, lang);
  steps.push({ title: t.mantra, body: "", main: main.main, sub: main.sub });
  return <PujaMode title={L(v.name, lang)} steps={steps} voice={VOICE[lang]} back={back} t={t} />;
}

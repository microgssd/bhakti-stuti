import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLang, num, type Lang } from "@/lib/i18n";
import { fillQ, qt } from "@/lib/i18n-quiz";
import { authEnabled, currentUser, getProfile, isMember } from "@/lib/supabase/server";
import { isUnlocked, needsMembership, quizState } from "@/lib/quiz";
import { rankOf, TESTS_PER_RANK } from "@/lib/quiz-ranks";
import QuizRunner from "@/components/quiz/QuizRunner";
import SignInButton from "@/components/quiz/SignInButton";
import RankBadge from "@/components/RankBadge";

export const metadata: Metadata = { title: "Gyan Pariksha test", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function TestPage(props: { params: Promise<{ lang: string; rank: string; test: string }> }) {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const rank = Number(params.rank), test = Number(params.test);
  if (!Number.isInteger(rank) || rank < 1 || rank > 9 || !Number.isInteger(test) || test < 1 || test > TESTS_PER_RANK) notFound();
  const d = qt(lang);
  const r = rankOf(rank);
  const user = authEnabled() ? await currentUser() : null;
  const head = (
    <header className="page-top pk-test-head">
      <RankBadge rank={rank} size={72} title={r.name[lang]} />
      <div>
        <span className="label"><Link href={`/${lang}/pariksha`}>{d.title}</Link></span>
        <h1>{r.name[lang]} · {fillQ(d.testOf, { t: num(test, lang) })}</h1>
        <p className="muted" style={{ margin: 0 }}>{r.covers[lang]}</p>
      </div>
    </header>
  );
  if (!user) return <div className="wrap" style={{ paddingBottom: 56 }}>{head}<div className="quiz-box"><p>{d.signInLine}</p><SignInButton label={d.signIn} /></div></div>;
  const profile = await getProfile(user.id);
  if (needsMembership(rank) && !isMember(profile)) {
    return (
      <div className="wrap" style={{ paddingBottom: 56 }}>{head}
        <div className="quiz-box members-only"><span className="mo-badge">★ {d.membersOnly}</span><p>{d.unlockLine}</p><Link className="btn solid" href={`/${lang}/membership`}>{d.becomeMember} →</Link></div>
      </div>
    );
  }
  const s = await quizState(user.id);
  if (!isUnlocked(s, rank, test)) {
    return <div className="wrap" style={{ paddingBottom: 56 }}>{head}<div className="quiz-box"><p>{d.notOpen}</p><Link className="btn" href={`/${lang}/pariksha`}>← {d.back}</Link></div></div>;
  }
  return <div className="wrap" style={{ paddingBottom: 56 }}>{head}<QuizRunner lang={lang} rank={rank} test={test} /></div>;
}

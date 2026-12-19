"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { num } from "@/lib/i18n";
import { fillQ, qt } from "@/lib/i18n-quiz";
import { FREE_RANKS, RANKS } from "@/lib/quiz-ranks";
import RankBadge from "@/components/RankBadge";
import DailyQuestion from "./DailyQuestion";
import SignInButton from "./SignInButton";

type Me = {
  enabled: boolean; signedIn?: boolean; member?: boolean; ranksDone?: number; passed?: number;
  next?: { rank: number; test: number } | null; japaStreak?: number;
  daily?: { q: string; opts: string[] } | null; answered?: { correct: boolean } | null; dailyStreak?: number;
};

/** Homepage block: signed-in visitors see their rank, next test, japa streak and today's question; others see the ladder. */
export default function HomeQuizTease({ lang }: { lang: Lang }) {
  const d = qt(lang);
  const [me, setMe] = useState<Me | null>(null);
  useEffect(() => {
    let live = true;
    fetch(`/api/quiz/me?lang=${lang}`).then((r) => r.json()).then((j) => live && setMe(j)).catch(() => live && setMe({ enabled: false }));
    return () => { live = false; };
  }, [lang]);
  if (!me?.enabled) return null;

  const done = me.ranksDone ?? 0;
  const next = me.next ? RANKS[me.next.rank - 1] : null;
  const needsPlan = next && next.n > FREE_RANKS && !me.member;
  return (
    <section className="home-block" aria-labelledby="pk-tease-h">
      <header className="hb-head">
        <h2 id="pk-tease-h"><RankBadge rank={Math.max(done, 1)} size={34} locked={!done} /> {d.teaseTitle}</h2>
        <p className="muted">{me.signedIn ? fillQ(d.progress, { n: num(me.passed ?? 0, lang) }) : d.teaseSignedOut}</p>
      </header>
      <div className="pk-tease">
        <div className="pk-tease-card">
          <RankBadge rank={Math.max(done, 1)} size={96} locked={!done} />
          <div style={{ minWidth: 0 }}>
            <span className="label">{d.yourRank}</span>
            <h3>{done ? RANKS[done - 1].name[lang] : d.noRank}</h3>
            {!me.signedIn ? (
              <>
                <div className="pk-tease-badges" aria-hidden="true">{RANKS.map((r) => <RankBadge key={r.n} rank={r.n} size={26} locked={r.n > 1} />)}</div>
                <div className="pk-tease-row"><SignInButton label={d.signIn} className="btn solid small" /><Link className="btn small" href={`/${lang}/pariksha`}>{d.openPariksha}</Link></div>
              </>
            ) : (
              <>
                <p className="muted" style={{ margin: 0 }}>{next && me.next ? fillQ(d.teaseNext, { rank: next.name[lang], t: num(me.next.test, lang) }) : d.teaseAllDone}</p>
                <div className="pk-tease-row">
                  {next && me.next && (needsPlan
                    ? <Link className="btn solid small" href={`/${lang}/membership`}>★ {d.becomeMember}</Link>
                    : <Link className="btn solid small" href={`/${lang}/pariksha/${me.next.rank}/${me.next.test}`}>{d.take} →</Link>)}
                  <Link className="btn small" href={`/${lang}/japa`}>{me.japaStreak ? fillQ(d.japaStreak, { n: num(me.japaStreak, lang) }) : d.japaStart}</Link>
                  <Link className="btn small" href={`/${lang}/profile`}>★ {d.profile}</Link>
                </div>
                {!me.member && <p className="muted" style={{ margin: "10px 0 0", fontSize: 13 }}>★ {d.unlockLine}</p>}
              </>
            )}
          </div>
        </div>
        {me.daily && <DailyQuestion lang={lang} q={me.daily.q} opts={me.daily.opts} already={me.answered} streak={me.dailyStreak} compact />}
      </div>
    </section>
  );
}

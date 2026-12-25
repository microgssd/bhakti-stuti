"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { num } from "@/lib/i18n";
import { fillQ, qt } from "@/lib/i18n-quiz";
import { FREE_RANKS, RANKS, TESTS_PER_RANK } from "@/lib/quiz-ranks";
import RankBadge from "@/components/RankBadge";
import DailyQuestion from "./DailyQuestion";
import SignInButton from "./SignInButton";
import { joinWords } from "@/lib/app-only";
type Me = {
  enabled: boolean; signedIn?: boolean; member?: boolean; ranksDone?: number; passed?: number;
  next?: { rank: number; test: number } | null; japaStreak?: number;
  daily?: { q: string; opts: string[] } | null; answered?: { correct: boolean } | null; dailyStreak?: number;
};

const H: Record<Lang, { title: string; rank: string }> = {
  en: { title: "How far can you rise?", rank: "Your rank" },
  hi: { title: "आप कितना ऊपर उठ सकते हैं?", rank: "आपका पद" },
  bn: { title: "আপনি কতদূর উঠতে পারেন?", rank: "আপনার পদ" },
};
const TOTAL = RANKS.length * TESTS_PER_RANK;

/** Homepage block: a maroon panel with the visitor's rank, the nine-rank ladder and today's question. */
export default function HomeQuizTease({ lang }: { lang: Lang }) {
  const d = qt(lang);
  const h = H[lang];
  const [me, setMe] = useState<Me | null>(null);
  useEffect(() => {
    let live = true;
    fetch(`/api/quiz/me?lang=${lang}`).then((r) => r.json()).then((j) => live && setMe(j)).catch(() => live && setMe({ enabled: false }));
    return () => { live = false; };
  }, [lang]);
  if (!me?.enabled) return null;

  const done = me.ranksDone ?? 0;
  const shown = Math.max(done, 1);
  const next = me.next ? RANKS[me.next.rank - 1] : null;
  const needsPlan = next && next.n > FREE_RANKS && !me.member;
  const passed = me.passed ?? 0;
  const pct = Math.round((Math.min(passed, TOTAL) / TOTAL) * 100);
  return (
    <section className="pk2" aria-labelledby="pk-tease-h">
      <div className="pk2-in">
        <div className="pk2-main">
          <span className="pk2-kick">{d.teaseTitle}</span>
          <h2 id="pk-tease-h">{h.title}</h2>
          <p className="pk2-sub">{me.signedIn ? fillQ(d.progress, { n: num(passed, lang) }) : d.teaseSignedOut}</p>

          <div className="pk2-rank">
            <span className="pk2-medal"><RankBadge rank={shown} size={112} locked={!done} /></span>
            <div style={{ minWidth: 0 }}>
              <span className="pk2-k">{h.rank}</span>
              <h3>{done ? RANKS[done - 1].name[lang] : d.noRank}</h3>
              {me.signedIn && <p>{next && me.next ? fillQ(d.teaseNext, { rank: next.name[lang], t: num(me.next.test, lang) }) : d.teaseAllDone}</p>}
              {me.signedIn && <div className="pk2-bar" role="img" aria-label={fillQ(d.progress, { n: num(passed, lang) })}><i style={{ width: `${pct}%` }} /></div>}
            </div>
          </div>

          <ol className="pk2-ladder" aria-label={d.teaseSignedOut}>
            {RANKS.map((r) => {
              const reached = r.n <= done;
              const current = me.signedIn ? r.n === (me.next?.rank ?? done) : r.n === 1;
              const memberOnly = r.n > FREE_RANKS && !me.member;
              return (
                <li key={r.n} className={`${reached ? "on" : ""}${current ? " now" : ""}${memberOnly ? " lock" : ""}`}>
                  <RankBadge rank={r.n} size={38} locked={!reached && !current} />
                  <span>{r.name[lang]}</span>
                </li>
              );
            })}
          </ol>

          <div className="pk2-cta">
            {!me.signedIn ? (
              <>
                <SignInButton label={d.signIn} className="pk2-btn gold" />
                <Link className="pk2-btn line" href={`/${lang}/pariksha`}>{d.openPariksha}</Link>
              </>
            ) : (
              <>
                {next && me.next && (needsPlan
                  ? <Link className="pk2-btn gold" href={`/${lang}/membership`}>★ {joinWords(lang, d.becomeMember)}</Link>
                  : <Link className="pk2-btn gold" href={`/${lang}/pariksha/${me.next.rank}/${me.next.test}`}>{d.take} →</Link>)}
                <Link className="pk2-btn line" href={`/${lang}/japa`}>{me.japaStreak ? fillQ(d.japaStreak, { n: num(me.japaStreak, lang) }) : d.japaStart}</Link>
              </>
            )}
          </div>
          {me.signedIn && !me.member && <p className="pk2-note">★ {d.unlockLine}</p>}
        </div>
        {me.daily && (
          <div className="pk2-q">
            <DailyQuestion lang={lang} q={me.daily.q} opts={me.daily.opts} already={me.answered} streak={me.dailyStreak} compact />
          </div>
        )}
      </div>
    </section>
  );
}

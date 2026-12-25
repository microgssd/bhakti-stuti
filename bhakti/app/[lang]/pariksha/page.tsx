import type { Metadata } from "next";
import Link from "next/link";
import { isLang, num, type Lang } from "@/lib/i18n";
import { fillQ, qt } from "@/lib/i18n-quiz";
import { authEnabled, currentUser, getProfile, isMember } from "@/lib/supabase/server";
import { dailyAnswered, dailyQuestion, dailyStreak, emptyState, isUnlocked, japaProgress, leaderboard, needsMembership, quizState } from "@/lib/quiz";
import { FREE_RANKS, JAPA_MILESTONES, RANKS, TESTS_PER_RANK } from "@/lib/quiz-ranks";
import RankBadge, { JapaMedal } from "@/components/RankBadge";
import DailyQuestion from "@/components/quiz/DailyQuestion";
import BoardToggle from "@/components/quiz/BoardToggle";
import { pageMeta } from "@/lib/site";
import { SEO } from "@/lib/seo-copy";
import SignInButton from "@/components/quiz/SignInButton";
import { joinWords } from "@/lib/app-only";
export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const c = SEO["/pariksha"][lang];
  return pageMeta(lang, "/pariksha", { title: c.title, description: c.desc, image: c.image });
}
export const dynamic = "force-dynamic";

export default async function ParikshaPage(props: { params: Promise<{ lang: string }> }) {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const d = qt(lang);
  const on = authEnabled();
  const user = on ? await currentUser() : null;
  const profile = user ? await getProfile(user.id) : null;
  const member = isMember(profile);
  const [state, daily, board, japa, answered, streak] = await Promise.all([
    user ? quizState(user.id) : Promise.resolve(emptyState()),
    on ? dailyQuestion(lang).catch(() => null) : Promise.resolve(null),
    on ? leaderboard(user?.id ?? null).catch(() => null) : Promise.resolve(null),
    user ? japaProgress(user.id).catch(() => null) : Promise.resolve(null),
    user ? dailyAnswered(user.id).catch(() => null) : Promise.resolve(null),
    user ? dailyStreak(user.id).catch(() => 0) : Promise.resolve(0),
  ]);
  const cur = state.ranksDone;
  const nextR = state.next ? RANKS[state.next.rank - 1] : null;
  const pct = Math.round((state.passedCount / (RANKS.length * TESTS_PER_RANK)) * 100);

  return (
    <div className="wrap pariksha" style={{ paddingBottom: 56 }}>
      <header className="page-top">
        <span className="deva-title" lang={lang === "bn" ? "bn" : "hi"}>{lang === "bn" ? "জ্ঞান পরীক্ষা" : d.deva}</span>
        <h1>{d.title}</h1>
        <p style={{ maxWidth: 720 }}>{d.sub}</p>
      </header>

      <section className="pk-hero">
        <RankBadge rank={Math.max(cur, 1)} size={132} locked={cur === 0} title={cur ? RANKS[cur - 1].name[lang] : d.noRank} />
        <div className="pk-hero-body">
          <span className="label">{d.yourRank}</span>
          <h2>{cur ? <>{RANKS[cur - 1].name[lang]} <small>· {RANKS[cur - 1].title[lang]}</small></> : d.noRank}</h2>
          <div className="pk-bar" aria-label={fillQ(d.progress, { n: num(state.passedCount, lang) })}><i style={{ width: `${pct}%` }} /></div>
          <p className="muted" style={{ margin: "6px 0 12px" }}>{fillQ(d.progress, { n: num(state.passedCount, lang) })}</p>
          {!on ? null : !user ? (
            <><p style={{ margin: "0 0 10px" }}>{d.signInLine}</p><SignInButton label={d.signIn} /></>
          ) : nextR && state.next ? (
            needsMembership(nextR.n) && !member
              ? <Link className="btn solid" href={`/${lang}/membership`}>★ {joinWords(lang, d.becomeMember)}</Link>
              : <Link className="btn solid" href={`/${lang}/pariksha/${state.next.rank}/${state.next.test}`}>{state.passedCount ? d.continue : d.startHere} → {fillQ(d.teaseNext, { rank: nextR.name[lang], t: num(state.next.test, lang) })}</Link>
          ) : <p><b>{d.teaseAllDone}</b></p>}
        </div>
      </section>

      {daily && (
        <section className="pk-section">
          <DailyQuestion lang={lang} q={daily.q} opts={daily.opts} already={answered} streak={streak} />
        </section>
      )}

      <section className="pk-section" aria-labelledby="ladder-h">
        <h2 id="ladder-h" className="pk-h">{d.rankBadges}</h2>
        <ol className="pk-ladder">
          {RANKS.map((r) => {
            const done = cur >= r.n;
            const lockedForPlan = needsMembership(r.n) && !member;
            return (
              <li key={r.n} className={`pk-rank${done ? " done" : ""}${lockedForPlan ? " pk-mem" : ""}`}>
                <RankBadge rank={r.n} size={76} locked={!done} title={r.name[lang]} />
                <div className="pk-rank-body">
                  <div className="pk-rank-head">
                    <b>{num(r.n, lang)}. {r.name[lang]}</b>
                    <span className="muted">{r.title[lang]}</span>
                    <span className={`pk-tag ${r.n <= FREE_RANKS ? "free" : "mem"}`}>{r.n <= FREE_RANKS ? d.free : `★ ${d.members}`}</span>
                  </div>
                  <p className="muted pk-covers">{r.covers[lang]}</p>
                  <div className="pk-tests">
                    {Array.from({ length: TESTS_PER_RANK }, (_, k) => {
                      const t = k + 1;
                      const st = state.tests[`${r.n}-${t}`];
                      const open = user ? !lockedForPlan && isUnlocked(state, r.n, t) : r.n === 1 && t === 1;
                      const label = `${d.test} ${num(t, lang)}`;
                      if (st?.passed) return <Link key={t} className="pk-test passed" href={`/${lang}/pariksha/${r.n}/${t}`} title={fillQ(d.best, { n: num(st.best, lang) })}>✓ {label}<small>{num(st.best, lang)}/{num(10, lang)}</small></Link>;
                      if (open) return <Link key={t} className="pk-test open" href={`/${lang}/pariksha/${r.n}/${t}`}>{label}<small>{st ? fillQ(d.best, { n: num(st.best, lang) }) : d.take}</small></Link>;
                      return <span key={t} className="pk-test locked" aria-disabled="true">{lockedForPlan ? "★" : "🔒"} {label}</span>;
                    })}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
        {on && !member && (
          <div className="pk-upsell members-only">
            <span className="mo-badge">★ {d.membersLine}</span>
            <p>{d.unlockLine}</p>
            <Link className="btn solid small" href={`/${lang}/membership`}>{joinWords(lang, d.becomeMember)} →</Link>
          </div>
        )}
      </section>

      {board && (
        <section className="pk-section" aria-labelledby="board-h">
          <h2 id="board-h" className="pk-h">{d.board}</h2>
          <p className="muted" style={{ marginTop: -6 }}>{d.boardSub}</p>
          {board.rows.length === 0 ? <p>{d.boardEmpty}</p> : (
            <ol className="pk-board">
              {board.rows.map((r) => (
                <li key={r.pos} className={r.you ? "you" : ""}>
                  <span className="pos mono">#{num(r.pos, lang)}</span>
                  {r.rank > 0 ? <RankBadge rank={r.rank} size={30} /> : <RankBadge rank={1} size={30} locked />}
                  <span className="nm">{r.name ?? d.devotee}{r.you && <em> · {d.you}</em>}</span>
                  <span className="mono muted">{num(r.passed, lang)} {d.tests} · {num(r.points, lang)} {d.pts}</span>
                </li>
              ))}
            </ol>
          )}
          {user && (
            <div className="pk-board-you">
              {board.you && !board.hidden && <b>{fillQ(d.yourPos, { n: num(board.you, lang) })}</b>}
              <BoardToggle hidden={board.hidden} labels={{ hide: d.hideMe, show: d.showMe, note: d.hiddenNote, failed: d.failed }} />
            </div>
          )}
        </section>
      )}

      <section className="pk-section" aria-labelledby="japa-h">
        <h2 id="japa-h" className="pk-h">{d.japaMedals}</h2>
        <p className="muted" style={{ marginTop: -6 }}>{d.japaMedalsSub}</p>
        <div className="pk-medals">
          {JAPA_MILESTONES.map((m) => {
            const got = Boolean(japa?.earned.includes(m.key)) && (m.free || member);
            const have = m.kind === "count" ? japa?.lifetime ?? 0 : japa?.bestStreak ?? 0;
            const left = Math.max(0, m.target - have);
            return (
              <div key={m.key} className={`pk-medal${got ? " got" : ""}`}>
                <JapaMedal k={m.key} size={64} locked={!got} />
                <b>{m.name[lang]}</b>
                <span className="muted">{m.line[lang]}</span>
                <span className="pk-medal-state">
                  {got ? `✓ ${d.earned}` : !m.free && !member ? `★ ${d.memberOnlyBadge}` : user ? fillQ(m.kind === "count" ? d.toGo : d.daysToGo, { n: num(left.toLocaleString("en-IN"), lang) }) : ""}
                </span>
              </div>
            );
          })}
        </div>
        <p><Link className="btn" href={`/${lang}/japa`}>{d.openJapa} →</Link></p>
      </section>
    </div>
  );
}

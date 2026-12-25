import type { Metadata } from "next";
import Link from "next/link";
import { isLang, num, type Lang } from "@/lib/i18n";
import { fillQ, qt } from "@/lib/i18n-quiz";
import { acc } from "@/lib/i18n-account";
import { authEnabled, currentUser, getProfile, isMember } from "@/lib/supabase/server";
import { dailyStreak, japaProgress, quizState } from "@/lib/quiz";
import { JAPA_MILESTONES, RANKS, TESTS_PER_RANK } from "@/lib/quiz-ranks";
import RankBadge, { JapaMedal } from "@/components/RankBadge";
import SignInButton from "@/components/quiz/SignInButton";
import HinduIcon from "@/components/icons/HinduIcon";
import { joinWords } from "@/lib/app-only";
export const metadata: Metadata = { title: "My badges", robots: { index: false } };
export const dynamic = "force-dynamic";

/** Profile: rank badge, every rank badge earned or still locked, japa medals and streaks. */
export default async function ProfilePage(props: { params: Promise<{ lang: string }> }) {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const d = qt(lang), a = acc(lang);
  const user = authEnabled() ? await currentUser() : null;
  if (!user) {
    return (
      <div className="wrap" style={{ paddingBottom: 56 }}>
        <header className="page-top"><h1>{d.profile}</h1><p>{d.signInLine}</p></header>
        <SignInButton label={d.signIn} />
      </div>
    );
  }
  const profile = await getProfile(user.id);
  const member = isMember(profile);
  const [state, japa, dstreak] = await Promise.all([quizState(user.id), japaProgress(user.id), dailyStreak(user.id).catch(() => 0)]);
  const cur = state.ranksDone;
  const name = profile?.name || user.email?.split("@")[0] || d.devotee;

  return (
    <div className="wrap profile-page" style={{ paddingBottom: 56 }}>
      <header className="page-top profile-head">
        <RankBadge rank={Math.max(cur, 1)} size={150} locked={cur === 0} title={cur ? RANKS[cur - 1].name[lang] : d.noRank} />
        <div>
          <span className="label">{d.profile}{member && <> · ★ {a.member}</>}</span>
          <h1>{name}</h1>
          <p style={{ margin: "4px 0 10px", fontSize: 20 }}>{cur ? <><b>{RANKS[cur - 1].name[lang]}</b> · {RANKS[cur - 1].title[lang]}</> : d.noRank}</p>
          <div className="profile-stats">
            <span><b>{num(state.passedCount, lang)}</b>/{num(RANKS.length * TESTS_PER_RANK, lang)} {d.tests}</span>
            <span><HinduIcon name="mala" size={20} /> <b>{num(japa.lifetime.toLocaleString("en-IN"), lang)}</b></span>
            {japa.streak > 0 && <span><HinduIcon name="flame" size={20} /> {fillQ(d.japaStreak, { n: num(japa.streak, lang) })}</span>}
            {dstreak > 0 && <span>★ {fillQ(d.dailyStreak, { n: num(dstreak, lang) })}</span>}
          </div>
          <p style={{ marginTop: 14, display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Link className="btn solid" href={`/${lang}/pariksha`}>{d.openPariksha} →</Link>
            <Link className="btn" href={`/${lang}/japa`}>{d.openJapa}</Link>
          </p>
        </div>
      </header>

      <section className="pk-section">
        <h2 className="pk-h">{d.rankBadges}</h2>
        <div className="profile-badges">
          {RANKS.map((r) => (
            <div key={r.n} className={`profile-badge${cur >= r.n ? " got" : ""}`}>
              <RankBadge rank={r.n} size={92} locked={cur < r.n} title={r.name[lang]} />
              <b>{r.name[lang]}</b>
              <span className="muted">{r.title[lang]}</span>
              {r.n > 3 && !member && <span className="pk-tag mem">★ {d.members}</span>}
            </div>
          ))}
        </div>
      </section>

      <section className="pk-section">
        <h2 className="pk-h">{d.japaMedals}</h2>
        <div className="pk-medals">
          {JAPA_MILESTONES.map((m) => {
            const got = japa.earned.includes(m.key) && (m.free || member);
            return (
              <div key={m.key} className={`pk-medal${got ? " got" : ""}`}>
                <JapaMedal k={m.key} size={64} locked={!got} />
                <b>{m.name[lang]}</b>
                <span className="muted">{m.line[lang]}</span>
                {!got && !m.free && !member && <span className="pk-medal-state">★ {d.memberOnlyBadge}</span>}
              </div>
            );
          })}
        </div>
      </section>

      {!member && (
        <div className="pk-upsell members-only">
          <span className="mo-badge">★ {d.membersLine}</span>
          <p>{d.unlockLine}</p>
          <Link className="btn solid small" href={`/${lang}/membership`}>{joinWords(lang, d.becomeMember)} →</Link>
        </div>
      )}
    </div>
  );
}

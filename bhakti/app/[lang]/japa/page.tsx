import type { Metadata } from "next";
import Link from "next/link";
import { isLang, num, type Lang } from "@/lib/i18n";
import { pt } from "@/lib/i18n-practice";
import { fillQ, qt } from "@/lib/i18n-quiz";
import { authEnabled, currentUser, getProfile, isMember } from "@/lib/supabase/server";
import { japaInit } from "@/lib/practice-data";
import { japaProgress } from "@/lib/quiz";
import { JAPA_MILESTONES } from "@/lib/quiz-ranks";
import JapaCounter from "@/components/practice/JapaCounter";
import { pageMeta } from "@/lib/site";
import { SEO } from "@/lib/seo-copy";
import { JapaMedal } from "@/components/RankBadge";

export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const c = SEO["/japa"][lang];
  return pageMeta(lang, "/japa", { title: c.title, description: c.desc, image: c.image });
}
export const dynamic = "force-dynamic";

/** Free for everyone on this device; signed-in accounts keep counts, streak and japa medals; members get every medal and a daily reminder. */
export default async function JapaPage(props: { params: Promise<{ lang: string }> }) {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const p = pt(lang), d = qt(lang);
  const user = authEnabled() ? await currentUser() : null;
  const member = user ? isMember(await getProfile(user.id)) : false;
  const [init, prog] = user ? await Promise.all([japaInit(user.id), japaProgress(user.id).catch(() => null)]) : [null, null];
  return (
    <div className="wrap" style={{ paddingBottom: 56 }}>
      <header className="page-top">
        <span className="label">{member ? <Link href={`/${lang}/practice`}>{p.myPractice}</Link> : p.japa}</span>
        <h1>{p.japa}</h1>
        <p>{p.japaSub}</p>
      </header>
      <JapaCounter lang={lang} member={Boolean(user)} init={init} plan={member ? "member" : user ? "free" : "guest"} />

      <section className="pk-section" style={{ marginTop: 28 }} aria-labelledby="jm-h">
        <h2 id="jm-h" className="pk-h">{d.japaMedals}</h2>
        <p className="muted" style={{ marginTop: -6 }}>{d.japaMedalsSub}</p>
        <div className="pk-medals">
          {JAPA_MILESTONES.map((m) => {
            const got = Boolean(prog?.earned.includes(m.key)) && (m.free || member);
            const have = m.kind === "count" ? prog?.lifetime ?? 0 : prog?.bestStreak ?? 0;
            const left = Math.max(0, m.target - have);
            return (
              <div key={m.key} className={`pk-medal${got ? " got" : ""}`}>
                <JapaMedal k={m.key} size={58} locked={!got} />
                <b>{m.name[lang]}</b>
                <span className="muted">{m.line[lang]}</span>
                <span className="pk-medal-state">
                  {got ? `✓ ${d.earned}` : !m.free && !member ? `★ ${d.memberOnlyBadge}` : user ? fillQ(m.kind === "count" ? d.toGo : d.daysToGo, { n: num(left.toLocaleString("en-IN"), lang) }) : ""}
                </span>
              </div>
            );
          })}
        </div>
        <p><Link className="btn" href={`/${lang}/profile`}>★ {d.profile} →</Link></p>
      </section>
    </div>
  );
}

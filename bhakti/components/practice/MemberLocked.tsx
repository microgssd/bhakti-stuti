import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import { pt } from "@/lib/i18n-practice";
import { vt } from "@/lib/i18n-vidhi";
import { joinWords } from "@/lib/app-only";
/** The members-only notice, styled like every other members-only block on the site. */
export function MemberLocked({ lang }: { lang: Lang }) {
  const p = pt(lang);
  return (
    <div className="members-only" style={{ margin: "28px 0", display: "flex", flexDirection: "column", gap: 10, alignItems: "flex-start" }}>
      <span className="mo-badge">★ {vt(lang).membersOnly}</span>
      <b>{p.lockedTitle}</b>
      <span>{p.lockedText}</span>
      <Link className="btn solid small" href={`/${lang}/membership`}>{joinWords(lang, p.join)} →</Link>
    </div>
  );
}

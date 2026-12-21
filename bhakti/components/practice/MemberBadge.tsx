import type { Lang } from "@/lib/i18n";
import { fill, pt } from "@/lib/i18n-practice";

/** The member's badge: a vermilion seal with ॐ, "Member", and since when. */
export default function MemberBadge({ lang, since, size = "large" }: { lang: Lang; since?: string | null; size?: "large" | "small" }) {
  const p = pt(lang);
  const d = since ? new Date(since).toLocaleDateString(lang === "en" ? "en-IN" : lang === "hi" ? "hi-IN" : "bn-IN", { month: "long", year: "numeric", timeZone: "Asia/Kolkata" }) : null;
  if (size === "small") return <span className="member-chip" title={d ? fill(p.memberSince, { d }) : p.memberBadge}>★ {p.memberBadge}</span>;
  return (
    <div className="member-badge">
      <svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#C4211A" />
        <circle cx="32" cy="32" r="25" fill="none" stroke="#F2F0EA" strokeWidth="1.5" strokeDasharray="2 3" />
        <text x="32" y="42" textAnchor="middle" fontSize="28" fill="#F2F0EA" fontFamily="serif">ॐ</text>
      </svg>
      <div>
        <b>★ {p.memberBadge}</b>
        {d && <span>{fill(p.memberSince, { d })}</span>}
      </div>
    </div>
  );
}

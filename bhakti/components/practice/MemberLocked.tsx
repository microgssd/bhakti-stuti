import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import { pt } from "@/lib/i18n-practice";

export function MemberLocked({ lang }: { lang: Lang }) {
  const p = pt(lang);
  return (
    <div className="notice" style={{ margin: "24px 0", display: "flex", flexDirection: "column", gap: 12, alignItems: "flex-start" }}>
      <b>{p.lockedTitle}</b>
      <span>{p.lockedText}</span>
      <Link className="btn solid" href={`/${lang}/membership`}>{p.join} →</Link>
    </div>
  );
}

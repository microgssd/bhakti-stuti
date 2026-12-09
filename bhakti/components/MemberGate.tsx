import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import { acc } from "@/lib/i18n-account";
import { currentUser, getProfile, isMember } from "@/lib/supabase/server";

export async function memberGate() {
  const user = await currentUser();
  return Boolean(user && isMember(await getProfile(user.id)));
}

export function Locked({ lang }: { lang: Lang }) {
  const a = acc(lang);
  return (
    <div className="notice" style={{ margin: "28px 0", display: "flex", flexDirection: "column", gap: 12, alignItems: "flex-start" }}>
      <span>{a.membersLocked}</span>
      <Link className="btn solid" href={`/${lang}/membership`}>{a.becomeMember} · ₹199 →</Link>
    </div>
  );
}

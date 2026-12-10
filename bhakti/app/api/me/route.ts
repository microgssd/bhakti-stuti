import { NextRequest } from "next/server";
import { authEnabled, currentUser, getProfile, isAdminEmail, isMember } from "@/lib/supabase/server";
import { touchProfile } from "@/lib/supabase/touch";

export const dynamic = "force-dynamic";

/** Who is signed in (for the header), and a throttled last-seen / location update. */
export async function GET(req: NextRequest) {
  if (!authEnabled()) return Response.json({ enabled: false });
  const user = await currentUser();
  if (!user) return Response.json({ enabled: true, user: null });
  const profile = await getProfile(user.id);
  await touchProfile(user, req.headers, { lastSeen: profile?.last_seen }).catch(() => {});
  const meta = user.user_metadata ?? {};
  return Response.json({
    enabled: true,
    user: { email: user.email, name: meta.full_name ?? meta.name ?? user.email, avatar: meta.avatar_url ?? meta.picture ?? null },
    member: isMember(profile),
    memberUntil: profile?.member_until ?? null,
    memberSince: profile?.member_since ?? null,
    status: profile?.subscription_status ?? null,
    admin: isAdminEmail(user.email),
  }, { headers: { "cache-control": "no-store" } });
}

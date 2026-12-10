import type { User } from "@supabase/supabase-js";
import { supabaseAdmin } from "./server";
import { visitorGeo } from "../geo";

/** Create/refresh the visitor's profile row with name, last-seen time, IP and location. */
export async function touchProfile(user: User, headers: Headers, opts: { force?: boolean; lastSeen?: string | null } = {}) {
  if (!opts.force && opts.lastSeen && Date.now() - new Date(opts.lastSeen).getTime() < 30 * 60_000) return;
  const g = visitorGeo(headers);
  const meta = user.user_metadata ?? {};
  await supabaseAdmin().from("profiles").upsert(
    {
      id: user.id,
      email: user.email ?? null,
      name: meta.full_name ?? meta.name ?? null,
      avatar_url: meta.avatar_url ?? meta.picture ?? null,
      last_seen: new Date().toISOString(),
      last_ip: g.ip,
      last_city: g.city,
      last_region: g.region,
      last_country: g.country,
    },
    { onConflict: "id" },
  );
}

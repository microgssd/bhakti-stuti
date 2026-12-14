import { currentUser, isAdminEmail, supabaseAdmin, type Profile } from "./supabase/server";

export async function requireAdmin() {
  const user = await currentUser();
  return user && isAdminEmail(user.email) ? user : null;
}

const regionName = (() => {
  try { const dn = new Intl.DisplayNames(["en"], { type: "region" }); return (c: string) => dn.of(c) ?? c; } catch { return (c: string) => c; }
})();
export const place = (p: Pick<Profile, "last_city" | "last_region" | "last_country">) =>
  [p.last_city, p.last_region, p.last_country ? regionName(p.last_country) : null].filter(Boolean).join(", ");

export async function adminStats() {
  const db = supabaseAdmin();
  const now = new Date();
  const iso = (ms: number) => new Date(now.getTime() - ms).toISOString();
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
  const count = async (q: PromiseLike<{ count: number | null }>) => (await q).count ?? 0;
  const [total, members, new7, active24, pays, countries] = await Promise.all([
    count(db.from("profiles").select("id", { count: "exact", head: true })),
    count(db.from("profiles").select("id", { count: "exact", head: true }).gt("member_until", now.toISOString())),
    count(db.from("profiles").select("id", { count: "exact", head: true }).gt("created_at", iso(7 * 86400_000))),
    count(db.from("profiles").select("id", { count: "exact", head: true }).gt("last_seen", iso(86400_000))),
    db.from("payments").select("amount, status").gte("created_at", monthStart),
    db.from("profiles").select("last_country").limit(10000),
  ]);
  const revenue = (pays.data ?? []).filter((p) => p.status === "captured").reduce((s, p) => s + (p.amount ?? 0), 0) / 100;
  const byCountry = new Map<string, number>();
  for (const r of countries.data ?? []) {
    const c = r.last_country ? regionName(r.last_country) : "Unknown";
    byCountry.set(c, (byCountry.get(c) ?? 0) + 1);
  }
  const top = [...byCountry.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  return { total, members, new7, active24, revenue, top };
}

export async function listUsers({ q = "", page = 1, size = 50 }: { q?: string; page?: number; size?: number }) {
  let query = supabaseAdmin().from("profiles").select("*", { count: "exact" }).order("created_at", { ascending: false });
  const term = q.trim().replace(/[%,()]/g, "");
  if (term) query = query.or(`email.ilike.%${term}%,name.ilike.%${term}%,last_city.ilike.%${term}%,last_ip.ilike.%${term}%`);
  const { data, count } = await query.range((page - 1) * size, page * size - 1);
  return { users: (data ?? []) as Profile[], count: count ?? 0 };
}

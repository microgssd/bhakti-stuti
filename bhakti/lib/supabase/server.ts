import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";
import { cookies } from "next/headers";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
const SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

/** Login and membership switch on only when Supabase is configured. */
export const authEnabled = () => Boolean(URL && ANON && SERVICE);

/** Supabase client acting as the signed-in visitor (reads/writes their auth cookies). */
export function supabaseServer() {
  const store = cookies();
  return createServerClient(URL, ANON, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try { list.forEach(({ name, value, options }) => store.set(name, value, options)); } catch { /* called from a server component */ }
      },
    },
  });
}

let admin: SupabaseClient | null = null;
/** Server-only client with full access. Never import this in client components. */
export function supabaseAdmin() {
  if (!admin) admin = createClient(URL, SERVICE, { auth: { persistSession: false, autoRefreshToken: false } });
  return admin;
}

export async function currentUser(): Promise<User | null> {
  if (!authEnabled()) return null;
  try {
    const { data } = await supabaseServer().auth.getUser();
    return data.user ?? null;
  } catch {
    return null;
  }
}

export function isAdminEmail(email?: string | null) {
  if (!email) return false;
  const list = (process.env.ADMIN_EMAILS ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  return list.includes(email.toLowerCase());
}

export type Profile = {
  id: string; email: string | null; name: string | null; avatar_url: string | null;
  created_at: string; last_seen: string | null; last_ip: string | null;
  last_city: string | null; last_region: string | null; last_country: string | null;
  member_until: string | null; member_since?: string | null; razorpay_subscription_id: string | null; subscription_status: string | null;
};

export async function getProfile(id: string): Promise<Profile | null> {
  const { data } = await supabaseAdmin().from("profiles").select("*").eq("id", id).maybeSingle();
  return (data as Profile) ?? null;
}

export const isMember = (p: Pick<Profile, "member_until"> | null) => Boolean(p?.member_until && new Date(p.member_until) > new Date());

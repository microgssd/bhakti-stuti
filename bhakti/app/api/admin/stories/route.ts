import { NextRequest } from "next/server";
import { revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { supabaseAdmin } from "@/lib/supabase/server";
import { KATHA_GROUPS, KATHA_TAG, type KathaGroup } from "@/lib/katha";

export const dynamic = "force-dynamic";

const ART = "art";
const str = (v: unknown, max: number) => String(v ?? "").replace(/\r\n/g, "\n").trim().slice(0, max);
const l3 = (v: unknown, max: number) => { const o = (v ?? {}) as Record<string, unknown>; return { en: str(o.en, max), hi: str(o.hi, max), bn: str(o.bn, max) }; };
const num = (v: unknown, lo: number, hi: number, d: number) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d; };
const SLUG = /^[a-z0-9-]{2,60}$/;

/** Admin: save (create or update) or delete a Katha story. Changes show on the site within seconds. */
export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) return Response.json({ error: "forbidden" }, { status: 403 });
  const b = await req.json().catch(() => ({}));
  const db = supabaseAdmin();

  if (b.action === "delete") {
    const slug = str(b.slug, 60);
    if (!SLUG.test(slug)) return Response.json({ error: "bad slug" }, { status: 400 });
    const { error } = await db.from("katha_stories").delete().eq("slug", slug);
    if (error) return Response.json({ error: error.message }, { status: 400 });
    // Remove pictures uploaded from the admin; the original painted set stays in the bucket (harmless, reusable).
    const { data: files } = await db.storage.from(ART).list(`katha/${slug}/custom`, { limit: 1000 });
    if (files?.length) await db.storage.from(ART).remove(files.map((f) => `katha/${slug}/custom/${f.name}`));
    revalidateTag(KATHA_TAG);
    return Response.json({ ok: true });
  }

  const s = b.story ?? {};
  const slug = str(s.slug, 60).toLowerCase();
  if (!SLUG.test(slug)) return Response.json({ error: "Web address (slug): 2–60 letters a–z, numbers and hyphens." }, { status: 400 });
  if (!KATHA_GROUPS.includes(s.grp as KathaGroup)) return Response.json({ error: "Choose a group." }, { status: 400 });
  const title = l3(s.title, 140);
  if (!title.en && !title.hi && !title.bn) return Response.json({ error: "Give the story a title in at least one language." }, { status: 400 });
  const rawPages = Array.isArray(s.pages) ? s.pages.slice(0, 30) : [];
  let pages: { en: string; hi: string; bn: string; img?: string }[];
  try {
  pages = rawPages.map((p: Record<string, unknown>) => {
    const img = p.img === undefined ? undefined : str(p.img, 200);
    if (img && !img.startsWith(`katha/${slug}/`)) throw new Error("bad picture path");
    return { ...l3(p, 4000), ...(img === undefined ? {} : { img }) };
  });
  } catch { return Response.json({ error: "A page picture does not belong to this story. Upload it again." }, { status: 400 }); }
  if (!pages.length || pages.every((p) => !p.en && !p.hi && !p.bn)) return Response.json({ error: "Add at least one page with text." }, { status: 400 });
  const row = {
    slug, grp: s.grp, ord: num(s.ord, 0, 999, 0), age: num(s.age, 2, 16, 5), minutes: num(s.minutes, 1, 60, 6),
    title, summary: l3(s.summary, 600), lesson: l3(s.lesson, 600), pages, published: s.published !== false, updated_at: new Date().toISOString(),
  };
  if (b.isNew) {
    const { data: exists } = await db.from("katha_stories").select("slug").eq("slug", slug).maybeSingle();
    if (exists) return Response.json({ error: "A story with this web address already exists. Choose another." }, { status: 400 });
  }
  const { error } = await db.from("katha_stories").upsert(row, { onConflict: "slug" });
  if (error) return Response.json({ error: error.message }, { status: 400 });
  revalidateTag(KATHA_TAG);
  return Response.json({ ok: true, slug });
}

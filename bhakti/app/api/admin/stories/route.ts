import { NextRequest } from "next/server";
import { revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { supabaseAdmin } from "@/lib/supabase/server";
import { KATHA_GROUPS, KATHA_TAG, type KathaGroup } from "@/lib/katha";

export const dynamic = "force-dynamic";

const ART = "art";
// Limits are generous (a page can hold about 3,000 words in any language). Text over a limit is refused with a
// clear message, never cut short silently.
const LIMIT = { title: 300, short: 3000, page: 20000 };
class TooLong extends Error {}
const str = (v: unknown, max: number, what = "Text") => {
  const t = String(v ?? "").replace(/\r\n?/g, "\n").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  if (t.length > max) throw new TooLong(`${what} is ${t.length.toLocaleString("en-IN")} characters; the limit is ${max.toLocaleString("en-IN")}. Split it into two pages.`);
  return t;
};
const l3 = (v: unknown, max: number, what = "Text") => { const o = (v ?? {}) as Record<string, unknown>; return { en: str(o.en, max, `${what} (English)`), hi: str(o.hi, max, `${what} (Hindi)`), bn: str(o.bn, max, `${what} (Bengali)`) }; };
const num = (v: unknown, lo: number, hi: number, d: number) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d; };
const SLUG = /^[a-z0-9-]{2,60}$/;

/** Admin: one full story, for the editor (the list page loads without page text). */
export async function GET(req: NextRequest) {
  if (!(await requireAdmin())) return Response.json({ error: "forbidden" }, { status: 403 });
  const slug = String(req.nextUrl.searchParams.get("slug") ?? "");
  if (!SLUG.test(slug)) return Response.json({ error: "bad slug" }, { status: 400 });
  const { data, error } = await supabaseAdmin().from("katha_stories")
    .select("slug, grp, ord, age, minutes, title, summary, lesson, pages, published").eq("slug", slug).maybeSingle();
  if (error) return Response.json({ error: error.message }, { status: 400 });
  return Response.json({ story: data ?? null }, { headers: { "cache-control": "no-store" } });
}

/** Admin: save (create or update) or delete a Katha story. Changes show on the site within seconds. */
export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) return Response.json({ error: "forbidden" }, { status: 403 });
  const b = await req.json().catch(() => ({}));
  const db = supabaseAdmin();

  if (b.action === "delete") {
    const slug = String(b.slug ?? "").trim();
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
  const slug = String(s.slug ?? "").trim().toLowerCase();
  if (!SLUG.test(slug)) return Response.json({ error: "Web address (slug): 2–60 letters a–z, numbers and hyphens." }, { status: 400 });
  if (!KATHA_GROUPS.includes(s.grp as KathaGroup)) return Response.json({ error: "Choose a group." }, { status: 400 });
  const rawPages = Array.isArray(s.pages) ? s.pages : [];
  if (rawPages.length > 40) return Response.json({ error: "A story can have up to 40 pages." }, { status: 400 });
  let row;
  try {
    const title = l3(s.title, LIMIT.title, "Title");
    if (!title.en && !title.hi && !title.bn) return Response.json({ error: "Give the story a title in at least one language." }, { status: 400 });
    const pages = rawPages.map((p: Record<string, unknown>, k: number) => {
      const img = p.img === undefined ? undefined : String(p.img ?? "").trim();
      if (img && (!img.startsWith(`katha/${slug}/`) || img.length > 200)) throw new TooLong(`The picture on page ${k + 1} does not belong to this story. Upload it again.`);
      return { ...l3(p, LIMIT.page, `Page ${k + 1}`), ...(img === undefined ? {} : { img }) };
    });
    if (!pages.length || pages.every((p: { en: string; hi: string; bn: string }) => !p.en && !p.hi && !p.bn)) return Response.json({ error: "Add at least one page with text." }, { status: 400 });
    row = {
      slug, grp: s.grp, ord: num(s.ord, 0, 999, 0), age: num(s.age, 2, 16, 5), minutes: num(s.minutes, 1, 120, 6),
      title, summary: l3(s.summary, LIMIT.short, "Summary"), lesson: l3(s.lesson, LIMIT.short, "Lesson"), pages,
      published: s.published !== false, updated_at: new Date().toISOString(),
    };
  } catch (e) {
    if (e instanceof TooLong) return Response.json({ error: e.message }, { status: 400 });
    throw e;
  }
  if (b.isNew) {
    const { data: exists } = await db.from("katha_stories").select("slug").eq("slug", slug).maybeSingle();
    if (exists) return Response.json({ error: "A story with this web address already exists. Choose another." }, { status: 400 });
  }
  const { error } = await db.from("katha_stories").upsert(row, { onConflict: "slug" });
  if (error) return Response.json({ error: error.message }, { status: 400 });
  revalidateTag(KATHA_TAG);
  return Response.json({ ok: true, slug });
}

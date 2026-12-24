import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { supabaseAdmin } from "@/lib/supabase/server";
import { allTutorials, OWN_IDS, TUT_GROUPS, TUT_TAG, type T3, type TutGroup, type Tutorial } from "@/lib/tutorials";
import { youTubeId } from "@/lib/youtube";

export const dynamic = "force-dynamic";

const NAMES = { en: "English", hi: "Hindi", bn: "Bengali" } as const;
const LANGS = ["en", "hi", "bn"] as const;
const ID = /^[a-z0-9-]{2,40}$/;
class Bad extends Error {}
const words = (v: unknown, max: number, what: string): T3 => {
  const o = (v ?? {}) as Record<string, unknown>;
  const one = (l: (typeof LANGS)[number]) => {
    const t = String(o[l] ?? "").replace(/\s+/g, " ").trim();
    if (t.length > max) throw new Bad(`${what} (${NAMES[l]}) is too long. Keep it under ${max} letters.`);
    return t;
  };
  return { en: one("en"), hi: one("hi"), bn: one("bn") };
};
const any = (t: T3) => !!(t.en || t.hi || t.bn);

/** Asks YouTube whether other websites may show this video. No answer at all never blocks saving. */
async function refused(id: string): Promise<string | null> {
  try {
    const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`, { signal: AbortSignal.timeout(6000), cache: "no-store" });
    if (r.status === 401) return "YouTube does not let other websites show this video. In YouTube Studio, open the video, choose Show more, and tick “Allow embedding”. If it is private, make it Public or Unlisted.";
    if (r.status === 403) return "This video is private. Make it Public or Unlisted in YouTube, then save again.";
    if (r.status === 400 || r.status === 404) return "YouTube has no video at this link. Check the link and paste it again.";
  } catch {}
  return null;
}

const row = (t: Tutorial, ord: number) => ({ id: t.id, grp: t.grp, ord, title: t.title, about: t.about, steps: t.steps, videos: t.videos, hidden: t.hidden, updated_at: new Date().toISOString() });

/** The learn page, the home page and the app page all show these. */
function refresh() {
  revalidateTag(TUT_TAG);
  for (const l of LANGS) for (const p of ["", "/learn", "/app"]) revalidatePath(`/${l}${p}`);
}

/** Admin: save, delete or reorder tutorial topics. */
export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) return Response.json({ error: "forbidden" }, { status: 403 });
  const b = await req.json().catch(() => ({}));
  const db = supabaseAdmin();
  try {
    const all = await allTutorials();
    if (b.action === "delete") {
      const id = String(b.id ?? "");
      if (!ID.test(id) || OWN_IDS.has(id)) throw new Bad("This topic can be hidden, but not deleted.");
      const { error } = await db.from("tutorials").delete().eq("id", id);
      if (error) throw new Bad(error.message);
      refresh();
      return Response.json({ ok: true });
    }
    if (b.action === "move") {
      const t = all.find((x) => x.id === b.id);
      if (!t) throw new Bad("This topic is not there any more. Reload the page.");
      const mates = all.filter((x) => x.grp === t.grp);
      const i = mates.indexOf(t), j = i + (b.by === -1 ? -1 : 1);
      if (j >= 0 && j < mates.length) {
        [mates[i], mates[j]] = [mates[j], mates[i]];
        const { error } = await db.from("tutorials").upsert(mates.map(row), { onConflict: "id" });
        if (error) throw new Bad(error.message);
        refresh();
      }
      return Response.json({ ok: true });
    }

    const s = b.topic ?? {};
    const was = all.find((x) => x.id === s.id);
    const id = was ? was.id : `t-${Date.now().toString(36)}`;
    if (!was && s.id) throw new Bad("This topic is not there any more. Reload the page.");
    if (!was && all.length >= 60) throw new Bad("There can be up to 60 topics. Delete one first.");
    const grp = s.grp as TutGroup;
    if (!TUT_GROUPS.includes(grp)) throw new Bad("Choose a section.");
    const title = words(s.title, 80, "The title");
    if (!any(title)) throw new Bad("Write a title in at least one language.");
    const steps = (Array.isArray(s.steps) ? s.steps.slice(0, 6) : []).map((x: unknown, i: number) => words(x, 160, `Step ${i + 1}`)).filter(any);
    const videos: T3 = { en: "", hi: "", bn: "" };
    for (const l of LANGS) {
      const raw = String(s.videos?.[l] ?? "").trim().slice(0, 500);
      if (!raw) continue;
      const v = youTubeId(raw);
      if (!v) throw new Bad(`${NAMES[l]}: this is not a YouTube video link. Copy it again from YouTube with Share, then Copy link.`);
      videos[l] = v;
    }
    const fresh = LANGS.filter((l) => videos[l] && videos[l] !== was?.videos[l]);
    const no = await Promise.all(fresh.map(async (l) => [l, await refused(videos[l])] as const));
    const bad = no.find(([, why]) => why);
    if (bad) throw new Bad(`${NAMES[bad[0]]}: ${bad[1]}`);

    const mates = all.filter((x) => x.grp === grp);
    const ord = was && was.grp === grp ? mates.indexOf(was) : mates.length;
    const t: Tutorial = { id, grp, title, about: words(s.about, 240, "The line under the title"), steps, videos, hidden: s.hidden === true, own: OWN_IDS.has(id) };
    // The others keep their places, so they are saved with it only when they have none in the database yet.
    const { error } = await db.from("tutorials").upsert(row(t, ord), { onConflict: "id" });
    if (error) throw new Bad(error.message);
    refresh();
    return Response.json({ ok: true, id });
  } catch (e) {
    return Response.json({ error: e instanceof Bad ? e.message : "This could not be saved. Please try again." }, { status: 400 });
  }
}

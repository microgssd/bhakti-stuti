import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { supabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const ART = "art";
const TYPES: Record<string, string> = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", svg: "image/svg+xml" };

/** Admin: a one-time link to upload a story picture straight to the public "art" bucket (katha/<slug>/custom/…). */
export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) return Response.json({ error: "forbidden" }, { status: 403 });
  const b = await req.json().catch(() => ({}));
  const slug = String(b.slug ?? "");
  if (Array.isArray(b.paths)) return pictureSet(slug, b.paths.map(String));
  const ext = String(b.ext ?? "").toLowerCase();
  if (!/^[a-z0-9-]{2,60}$/.test(slug)) return Response.json({ error: "Set the story's web address first." }, { status: 400 });
  if (!TYPES[ext]) return Response.json({ error: "Picture must be JPG, PNG, WebP or SVG." }, { status: 400 });
  if (Number(b.bytes) > 3 * 1024 * 1024) return Response.json({ error: "Picture is larger than 3 MB. Please make it smaller." }, { status: 400 });
  const db = supabaseAdmin();
  await readyBucket();
  const stamp = new Date().toISOString().replace(/[-:T.Z]/g, "").slice(0, 14) + Math.random().toString(36).slice(2, 6);
  const path = `katha/${slug}/custom/${stamp}.${ext}`;
  const { data, error } = await db.storage.from(ART).createSignedUploadUrl(path);
  if (error || !data) return Response.json({ error: error?.message ?? "upload link failed" }, { status: 500 });
  return Response.json({ bucket: ART, path: data.path, token: data.token, contentType: TYPES[ext] });
}

/** Make sure the bucket exists and accepts photos as well as the painted SVGs. */
async function readyBucket() {
  const db = supabaseAdmin();
  const opts = { public: true, fileSizeLimit: "3MB", allowedMimeTypes: ["image/svg+xml", "image/webp", "image/png", "image/jpeg"] };
  const { error } = await db.storage.updateBucket(ART, opts);
  if (error) await db.storage.createBucket(ART, opts);
}

/** Links for one story's painted set (katha/<slug>/NNN.svg and thumb/NNN.webp), used by "Import stories file".
 *  Only this story's own page pictures can be written; sending a set again replaces it. */
async function pictureSet(slug: string, paths: string[]) {
  const ok = new RegExp(`^katha/${/^[a-z0-9-]{2,60}$/.test(slug) ? slug : "-"}/(\\d{3}\\.svg|thumb/\\d{3}\\.webp)$`);
  if (!paths.length || paths.length > 80 || !paths.every((p) => ok.test(p))) return Response.json({ error: "These pictures do not belong to this story." }, { status: 400 });
  await readyBucket();
  const db = supabaseAdmin();
  const links = await Promise.all(paths.map((p) => db.storage.from(ART).createSignedUploadUrl(p, { upsert: true })));
  const bad = links.find((l) => l.error || !l.data);
  if (bad) return Response.json({ error: bad.error?.message ?? "upload link failed" }, { status: 500 });
  return Response.json({ bucket: ART, links: links.map((l) => ({ path: l.data!.path, token: l.data!.token, contentType: TYPES[l.data!.path.split(".").pop()!] })) });
}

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
  const ext = String(b.ext ?? "").toLowerCase();
  if (!/^[a-z0-9-]{2,60}$/.test(slug)) return Response.json({ error: "Set the story's web address first." }, { status: 400 });
  if (!TYPES[ext]) return Response.json({ error: "Picture must be JPG, PNG, WebP or SVG." }, { status: 400 });
  if (Number(b.bytes) > 3 * 1024 * 1024) return Response.json({ error: "Picture is larger than 3 MB. Please make it smaller." }, { status: 400 });
  const db = supabaseAdmin();
  // Make sure the bucket exists and accepts photos as well as the painted SVGs.
  const opts = { public: true, fileSizeLimit: "3MB", allowedMimeTypes: ["image/svg+xml", "image/webp", "image/png", "image/jpeg"] };
  const { error: upd } = await db.storage.updateBucket(ART, opts);
  if (upd) await db.storage.createBucket(ART, opts);
  const stamp = new Date().toISOString().replace(/[-:T.Z]/g, "").slice(0, 14) + Math.random().toString(36).slice(2, 6);
  const path = `katha/${slug}/custom/${stamp}.${ext}`;
  const { data, error } = await db.storage.from(ART).createSignedUploadUrl(path);
  if (error || !data) return Response.json({ error: error?.message ?? "upload link failed" }, { status: 500 });
  return Response.json({ bucket: ART, path: data.path, token: data.token, contentType: TYPES[ext] });
}

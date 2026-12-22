import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { supabaseAdmin } from "@/lib/supabase/server";
import { AUDIO_BUCKET, AUDIO_PATH } from "@/lib/gita-audio";

export const dynamic = "force-dynamic";

/** Admin: one-time upload links for up to 40 audio files, so the browser sends them straight to Supabase Storage. */
export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) return Response.json({ error: "forbidden" }, { status: 403 });
  const b = await req.json().catch(() => ({}));
  const paths: unknown[] = Array.isArray(b.paths) ? b.paths : [];
  if (!paths.length || paths.length > 40 || !paths.every((p) => typeof p === "string" && AUDIO_PATH.test(p))) {
    return Response.json({ error: "Those are not Gita audio files." }, { status: 400 });
  }
  const store = supabaseAdmin().storage.from(AUDIO_BUCKET);
  const links = await Promise.all((paths as string[]).map(async (path) => {
    const { data, error } = await store.createSignedUploadUrl(path, { upsert: true });
    return error || !data ? null : { path, token: data.token };
  }));
  if (links.some((l) => !l)) return Response.json({ error: "Storage did not give an upload link. Try again." }, { status: 502 });
  return Response.json({ bucket: AUDIO_BUCKET, links });
}

/** Admin: the files already uploaded for one chapter, so an interrupted upload carries on where it stopped. */
export async function GET(req: NextRequest) {
  if (!(await requireAdmin())) return Response.json({ error: "forbidden" }, { status: 403 });
  const dir = req.nextUrl.searchParams.get("dir") ?? "";
  if (!/^gita-hi-v[0-9]{1,3}\/(?:[1-9]|1[0-8])$/.test(dir)) return Response.json({ error: "bad folder" }, { status: 400 });
  const { data, error } = await supabaseAdmin().storage.from(AUDIO_BUCKET).list(dir, { limit: 200 });
  if (error) return Response.json({ error: error.message }, { status: 502 });
  return Response.json({ files: (data ?? []).map((f) => ({ name: f.name, size: (f.metadata as { size?: number } | null)?.size ?? 0 })) });
}

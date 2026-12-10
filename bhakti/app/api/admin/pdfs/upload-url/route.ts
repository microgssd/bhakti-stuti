import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { supabaseAdmin } from "@/lib/supabase/server";
import { COVER_BUCKET, isPdfLang, PDF_BUCKET } from "@/lib/pdf-shop";

export const dynamic = "force-dynamic";

/**
 * Admin: a one-time upload link so the browser sends the file straight to Supabase Storage
 * (PDFs are too big to pass through the site's own server).
 */
export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) return Response.json({ error: "forbidden" }, { status: 403 });
  const b = await req.json().catch(() => ({}));
  const slug = String(b.slug ?? "");
  if (!/^[a-z0-9-]{2,80}$/.test(slug)) return Response.json({ error: "bad slug" }, { status: 400 });
  const stamp = new Date().toISOString().replace(/[-:T.Z]/g, "").slice(0, 14);
  let bucket: string, path: string;
  if (b.kind === "cover") {
    const ext = String(b.ext ?? "").toLowerCase();
    if (!["jpg", "jpeg", "png", "webp"].includes(ext)) return Response.json({ error: "Cover must be JPG, PNG or WebP." }, { status: 400 });
    bucket = COVER_BUCKET;
    path = `${slug}/cover-${stamp}.${ext}`;
  } else {
    if (!isPdfLang(b.lang)) return Response.json({ error: "bad language" }, { status: 400 });
    if (Number(b.bytes) > 50 * 1024 * 1024) return Response.json({ error: "PDF is larger than 50 MB." }, { status: 400 });
    bucket = PDF_BUCKET;
    path = `${slug}/${b.lang}/${stamp}.pdf`;
  }
  const { data, error } = await supabaseAdmin().storage.from(bucket).createSignedUploadUrl(path);
  if (error || !data) return Response.json({ error: error?.message ?? "upload link failed" }, { status: 500 });
  return Response.json({ bucket, path: data.path, token: data.token });
}

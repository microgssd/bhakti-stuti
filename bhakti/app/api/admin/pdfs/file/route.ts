import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { supabaseAdmin } from "@/lib/supabase/server";
import { catalogChanged, COVER_BUCKET, isPdfLang, PDF_BUCKET } from "@/lib/pdf-shop";

export const dynamic = "force-dynamic";

const safeName = (s: string) => s.replace(/[^\p{L}\p{N} ._-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 120) || "book.pdf";

/** Admin: after an upload, attach the file to the book (replacing the old one), or remove a language. */
export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) return Response.json({ error: "forbidden" }, { status: 403 });
  const b = await req.json().catch(() => ({}));
  const db = supabaseAdmin();
  const slug = String(b.slug ?? "");
  if (!/^[a-z0-9-]{2,80}$/.test(slug)) return Response.json({ error: "bad slug" }, { status: 400 });
  const path = String(b.path ?? "");

  if (b.kind === "cover") {
    if (!path.startsWith(`${slug}/cover-`)) return Response.json({ error: "bad path" }, { status: 400 });
    const { data: old } = await db.from("pdf_products").select("cover_path").eq("slug", slug).maybeSingle();
    await db.from("pdf_products").update({ cover_path: path }).eq("slug", slug);
    if (old?.cover_path && old.cover_path !== path) await db.storage.from(COVER_BUCKET).remove([old.cover_path]);
    catalogChanged();
    return Response.json({ ok: true });
  }

  const lang = b.lang;
  if (!isPdfLang(lang)) return Response.json({ error: "bad language" }, { status: 400 });
  const { data: old } = await db.from("pdf_files").select("storage_path, version").eq("product_slug", slug).eq("lang", lang).maybeSingle();

  const label = String(b.label ?? "").replace(/[<>]/g, "").trim().slice(0, 40) || null;
  if (b.action === "label") {
    const { error } = await db.from("pdf_files").update({ label }).eq("product_slug", slug).eq("lang", lang);
    if (error) return Response.json({ error: /label/.test(error.message) ? "Run supabase/vidhi-pdf-variants.sql first to enable edition labels." : error.message }, { status: 400 });
    catalogChanged();
    return Response.json({ ok: true });
  }

  if (b.action === "remove") {
    if (old) {
      await db.from("pdf_files").delete().eq("product_slug", slug).eq("lang", lang);
      await db.storage.from(PDF_BUCKET).remove([old.storage_path]);
    }
    catalogChanged();
    return Response.json({ ok: true });
  }

  if (!path.startsWith(`${slug}/${lang}/`) || !path.endsWith(".pdf")) return Response.json({ error: "bad path" }, { status: 400 });
  // Make sure the upload really landed and is a PDF.
  const { data: signed } = await db.storage.from(PDF_BUCKET).createSignedUrl(path, 60);
  const magic = signed
    ? await fetch(signed.signedUrl, { headers: { range: "bytes=0-4" } }).then((r) => (r.ok ? r.text() : "")).catch(() => "")
    : "";
  if (!magic.startsWith("%PDF-")) {
    await db.storage.from(PDF_BUCKET).remove([path]);
    return Response.json({ error: "That file is not a PDF." }, { status: 400 });
  }
  const row = {
    product_slug: slug,
    lang,
    storage_path: path,
    file_name: safeName(String(b.fileName ?? `${slug}-${lang}.pdf`)).replace(/(\.pdf)?$/i, ".pdf"),
    bytes: Number(b.bytes) || null,
    version: (old?.version ?? 0) + 1,
    uploaded_at: new Date().toISOString(),
  };
  let { error } = await db.from("pdf_files").upsert((label ? { ...row, label } : row) as typeof row, { onConflict: "product_slug,lang" });
  if (error && label && /label/.test(error.message)) ({ error } = await db.from("pdf_files").upsert(row, { onConflict: "product_slug,lang" }));
  if (error) return Response.json({ error: error.message }, { status: 400 });
  if (old && old.storage_path !== path) await db.storage.from(PDF_BUCKET).remove([old.storage_path]);
  catalogChanged();
  return Response.json({ ok: true, version: row.version });
}

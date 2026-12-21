import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { supabaseAdmin } from "@/lib/supabase/server";
import { catalogChanged, COVER_BUCKET, PDF_BUCKET } from "@/lib/pdf-shop";

export const dynamic = "force-dynamic";

const text = (v: unknown, max = 400) => String(v ?? "").trim().slice(0, max);
const l3 = (v: unknown, max: number) => {
  const o = (v ?? {}) as Record<string, unknown>;
  return { en: text(o.en, max), hi: text(o.hi, max), bn: text(o.bn, max) };
};
const int = (v: unknown) => (v === "" || v == null ? null : Math.round(Number(v)));

/** Admin: create/update a book; delete one that has never been sold, or archive one that has. */
export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) return Response.json({ error: "forbidden" }, { status: 403 });
  const b = await req.json().catch(() => ({}));
  const db = supabaseAdmin();

  if (b.action === "restore") {
    const slug = text(b.slug, 80);
    const { data: cur } = await db.from("pdf_products").select("tags").eq("slug", slug).maybeSingle();
    const { error } = await db.from("pdf_products").update({ tags: (cur?.tags ?? []).filter((t: string) => t !== "archived") }).eq("slug", slug);
    if (error) return Response.json({ error: error.message }, { status: 400 });
    catalogChanged();
    return Response.json({ ok: true });
  }

  if (b.action === "delete") {
    const slug = text(b.slug, 80);
    const { count } = await db.from("pdf_orders").select("id", { count: "exact", head: true }).eq("product_slug", slug);
    if (count) {
      // Sold books are archived, not deleted: past buyers can still download their copy.
      const { data: cur } = await db.from("pdf_products").select("tags").eq("slug", slug).maybeSingle();
      const tags = [...new Set([...(cur?.tags ?? []), "archived"])];
      const { error } = await db.from("pdf_products").update({ active: false, tags }).eq("slug", slug);
      if (error) return Response.json({ error: error.message }, { status: 400 });
      catalogChanged();
      return Response.json({ ok: true, archived: true });
    }
    const { data: files } = await db.from("pdf_files").select("storage_path").eq("product_slug", slug);
    const { data: p } = await db.from("pdf_products").select("cover_path").eq("slug", slug).maybeSingle();
    if (files?.length) await db.storage.from(PDF_BUCKET).remove(files.map((f) => f.storage_path));
    if (p?.cover_path) await db.storage.from(COVER_BUCKET).remove([p.cover_path]);
    const { error } = await db.from("pdf_products").delete().eq("slug", slug);
    if (error) return Response.json({ error: error.message }, { status: 400 });
    catalogChanged();
    return Response.json({ ok: true });
  }

  const p = b.product ?? {};
  const slug = text(p.slug, 80).toLowerCase();
  if (!/^[a-z0-9-]{2,80}$/.test(slug)) return Response.json({ error: "Slug: use a-z, 0-9 and hyphens only." }, { status: 400 });
  const name = l3(p.name, 160);
  if (!name.en && !name.hi && !name.bn) return Response.json({ error: "Give the book a name in at least one language." }, { status: 400 });
  const price = int(p.price), mrp = int(p.mrp);
  if (price == null || !Number.isFinite(price) || price < 0 || price > 100000) return Response.json({ error: "Price must be a whole number of rupees." }, { status: 400 });
  if (mrp != null && (!Number.isFinite(mrp) || mrp < 0)) return Response.json({ error: "MRP must be a whole number of rupees." }, { status: 400 });
  const row = {
    slug,
    name,
    description: l3(p.description, 600),
    price,
    mrp,
    tags: String(p.tags ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean).slice(0, 12),
    active: Boolean(p.active),
    member_included: Boolean(p.member_included),
    sort: int(p.sort) ?? 100,
  };
  const original = text(b.originalSlug, 80);
  const q = original ? db.from("pdf_products").update(row).eq("slug", original) : db.from("pdf_products").insert(row);
  const { error } = await q;
  if (error) return Response.json({ error: error.code === "23505" ? "A book with this slug already exists." : error.message }, { status: 400 });
  catalogChanged();
  return Response.json({ ok: true, slug });
}

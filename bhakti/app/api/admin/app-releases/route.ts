import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { supabaseAdmin } from "@/lib/supabase/server";
import { APP_BUCKET, VERSION_NAME } from "@/lib/app-release";

export const dynamic = "force-dynamic";

const text = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);
const notesOf = (v: unknown) => {
  const o = (v ?? {}) as Record<string, unknown>;
  return { en: text(o.en, 1500), hi: text(o.hi, 1500), bn: text(o.bn, 1500) };
};
const PATH = /^android\/[0-9]{1,10}-[0-9]{14}\.apk$/;

/**
 * Admin: publish an uploaded APK as a release, change a release (required / hidden / notes), or delete one.
 * Only the admin can reach this; the APK itself was sent straight to storage with a one-time link.
 */
export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return Response.json({ error: "forbidden" }, { status: 403 });
  const b = await req.json().catch(() => ({}));
  const db = supabaseAdmin();

  if (b.action === "update") {
    const id = Number(b.id);
    const patch: Record<string, unknown> = {};
    if (typeof b.required === "boolean") patch.required = b.required;
    if (typeof b.published === "boolean") patch.published = b.published;
    if (b.notes) patch.notes = notesOf(b.notes);
    if (!Number.isInteger(id) || !Object.keys(patch).length) return Response.json({ error: "nothing to change" }, { status: 400 });
    const { error } = await db.from("app_releases").update(patch).eq("id", id);
    if (error) return Response.json({ error: error.message }, { status: 400 });
    return Response.json({ ok: true });
  }

  if (b.action === "delete") {
    const id = Number(b.id);
    const { data: r } = await db.from("app_releases").select("storage_path").eq("id", id).maybeSingle();
    if (!r) return Response.json({ error: "not found" }, { status: 404 });
    await db.storage.from(APP_BUCKET).remove([r.storage_path]);
    const { error } = await db.from("app_releases").delete().eq("id", id);
    if (error) return Response.json({ error: error.message }, { status: 400 });
    return Response.json({ ok: true });
  }

  // Publish a new release.
  const versionName = text(b.versionName, 20);
  const versionCode = Number(b.versionCode);
  const path = text(b.path, 120);
  const sha256 = text(b.sha256, 64).toLowerCase();
  if (!VERSION_NAME.test(versionName)) return Response.json({ error: "Version name looks like 1.11.0." }, { status: 400 });
  if (!Number.isInteger(versionCode) || versionCode < 1) return Response.json({ error: "Version code must be a whole number." }, { status: 400 });
  if (!PATH.test(path) || !path.startsWith(`android/${versionCode}-`)) return Response.json({ error: "bad upload" }, { status: 400 });
  if (!/^[0-9a-f]{64}$/.test(sha256)) return Response.json({ error: "missing file fingerprint" }, { status: 400 });

  const { data: newest } = await db.from("app_releases").select("version_code").eq("platform", "android")
    .order("version_code", { ascending: false }).limit(1).maybeSingle();
  if (newest && versionCode <= newest.version_code) {
    await db.storage.from(APP_BUCKET).remove([path]);
    return Response.json({ error: `Version code must be higher than ${newest.version_code} (the newest release). Android will not install a lower or equal one as an update.` }, { status: 400 });
  }

  // The file must really be in storage, at the size the browser reported.
  const [folder, name] = path.split("/");
  const { data: listed } = await db.storage.from(APP_BUCKET).list(folder, { search: name, limit: 5 });
  const obj = listed?.find((o) => o.name === name);
  const size = Number((obj?.metadata as { size?: number } | undefined)?.size ?? 0);
  if (!obj || !size) return Response.json({ error: "The upload did not arrive. Try again." }, { status: 400 });
  if (Number(b.bytes) && size !== Number(b.bytes)) {
    await db.storage.from(APP_BUCKET).remove([path]);
    return Response.json({ error: "The uploaded file is incomplete. Try again." }, { status: 400 });
  }

  const { data, error } = await db.from("app_releases").insert({
    platform: "android",
    version_name: versionName,
    version_code: versionCode,
    notes: notesOf(b.notes),
    required: b.required === true,
    published: true,
    storage_path: path,
    file_name: text(b.fileName, 200) || null,
    bytes: size,
    sha256,
    created_by: admin.id,
  }).select("id").single();
  if (error) return Response.json({ error: error.message }, { status: 400 });
  return Response.json({ ok: true, id: data.id });
}

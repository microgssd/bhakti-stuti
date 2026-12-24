/**
 * The Android app downloaded straight from this website (not Google Play).
 * Releases are uploaded in Admin → App; the newest published one is what the download button,
 * the /app page and the in-app "update available" check all use.
 */
import { supabaseAdmin } from "./supabase/server";

export const APP_BUCKET = "app-releases";
export const APK_MIME = "application/vnd.android.package-archive";
/** Largest APK the storage bucket accepts (Supabase free plan: 50 MB a file). */
export const APK_MAX_BYTES = Number(process.env.APP_APK_MAX_BYTES) || 50 * 1024 * 1024;

export type L3 = { en: string; hi: string; bn: string };
export type AppRelease = {
  id: number;
  version_name: string;
  version_code: number;
  notes: Partial<L3>;
  required: boolean;
  published: boolean;
  storage_path: string;
  file_name: string | null;
  bytes: number | null;
  sha256: string | null;
  created_at: string;
};

const COLS = "id, version_name, version_code, notes, required, published, storage_path, file_name, bytes, sha256, created_at";

export const VERSION_NAME = /^[0-9]{1,3}(\.[0-9]{1,3}){1,3}$/;

/** Public file address; `download` makes the browser save it as e.g. bhakti-stuti-1.11.0.apk. */
export function apkUrl(r: Pick<AppRelease, "storage_path" | "version_name">) {
  const base = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/+$/, "");
  const path = r.storage_path.split("/").map(encodeURIComponent).join("/");
  return `${base}/storage/v1/object/public/${APP_BUCKET}/${path}?download=${encodeURIComponent(`bhakti-stuti-${r.version_name}.apk`)}`;
}

export async function latestRelease(): Promise<AppRelease | null> {
  try {
    const { data } = await supabaseAdmin()
      .from("app_releases").select(COLS)
      .eq("platform", "android").eq("published", true)
      .order("version_code", { ascending: false }).limit(1).maybeSingle();
    return (data as AppRelease | null) ?? null;
  } catch {
    return null;
  }
}

export async function allReleases(): Promise<AppRelease[]> {
  const { data } = await supabaseAdmin().from("app_releases").select(COLS).eq("platform", "android").order("version_code", { ascending: false }).limit(100);
  return (data as AppRelease[] | null) ?? [];
}

/**
 * What a phone running `installed` (its version code) should be told. The update is required when any
 * published release newer than the phone's is marked required (a skipped required update stays required).
 */
export async function updateFor(installed: number | null) {
  const latest = await latestRelease();
  if (!latest) return { available: false as const };
  let required = false;
  if (installed != null && installed < latest.version_code) {
    const { count } = await supabaseAdmin()
      .from("app_releases").select("id", { count: "exact", head: true })
      .eq("platform", "android").eq("published", true).eq("required", true).gt("version_code", installed);
    required = (count ?? 0) > 0;
  }
  return {
    available: installed == null || installed < latest.version_code,
    required,
    versionName: latest.version_name,
    versionCode: latest.version_code,
    notes: { en: latest.notes.en ?? "", hi: latest.notes.hi ?? "", bn: latest.notes.bn ?? "" },
    bytes: latest.bytes,
    sha256: latest.sha256,
    publishedAt: latest.created_at,
  };
}

export const mb = (bytes: number | null | undefined) => (bytes ? `${(bytes / 1048576).toFixed(1)} MB` : "");

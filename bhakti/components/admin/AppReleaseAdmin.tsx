"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

type L3 = { en?: string; hi?: string; bn?: string };
export type Release = {
  id: number; version_name: string; version_code: number; notes: L3; required: boolean; published: boolean;
  file_name: string | null; bytes: number | null; sha256: string | null; created_at: string; url: string;
};

const mb = (n: number | null) => (n ? `${(n / 1048576).toFixed(1)} MB` : "");
const when = (s: string) => new Date(s).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });
const LANGS = [["en", "English"], ["hi", "हिंदी"], ["bn", "বাংলা"]] as const;
const APK = "application/vnd.android.package-archive";

async function post(url: string, body: unknown) {
  const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.message || j.error || `Request failed (${r.status})`);
  return j;
}

async function sha256Hex(f: File) {
  const d = await crypto.subtle.digest("SHA-256", await f.arrayBuffer());
  return [...new Uint8Array(d)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

/** A real APK is a zip file: it starts with "PK". */
async function looksLikeApk(f: File) {
  const head = new Uint8Array(await f.slice(0, 4).arrayBuffer());
  return head[0] === 0x50 && head[1] === 0x4b;
}

export default function AppReleaseAdmin({ releases, maxBytes }: { releases: Release[]; maxBytes: number }) {
  const router = useRouter();
  const newest = releases[0];
  const [file, setFile] = useState<File | null>(null);
  const [name, setName] = useState("");
  const [code, setCode] = useState(newest ? String(newest.version_code + 1) : "");
  const [notes, setNotes] = useState<L3>({});
  const [required, setRequired] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const run = async (label: string, fn: () => Promise<unknown>, done: string) => {
    setBusy(label); setMsg(null);
    try { await fn(); setMsg({ ok: true, text: done }); router.refresh(); return true; }
    catch (e) { setMsg({ ok: false, text: (e as Error).message }); return false; }
    finally { setBusy(null); }
  };

  const publish = async () => {
    if (!file) return setMsg({ ok: false, text: "Choose the APK file." });
    if (!/\.apk$/i.test(file.name) || !(await looksLikeApk(file))) return setMsg({ ok: false, text: "That is not an APK file." });
    if (file.size > maxBytes) return setMsg({ ok: false, text: `The APK is ${mb(file.size)}; the limit is ${mb(maxBytes)}. Build it with --split-per-abi (arm64 file) or raise the storage limit.` });
    if (!/^[0-9]{1,3}(\.[0-9]{1,3}){1,3}$/.test(name.trim())) return setMsg({ ok: false, text: "Version name looks like 1.11.0 (the part before + in pubspec.yaml)." });
    const vc = Number(code);
    if (!Number.isInteger(vc) || vc < 1) return setMsg({ ok: false, text: "Version code is the number after + in pubspec.yaml, e.g. 19." });
    if (newest && vc <= newest.version_code) return setMsg({ ok: false, text: `Version code must be higher than ${newest.version_code}.` });
    const ok = await run("uploading", async () => {
      setBusy("checking the file");
      const sha256 = await sha256Hex(file);
      setBusy("uploading");
      const link = await post("/api/admin/app-releases/upload-url", { versionCode: vc, bytes: file.size });
      const { error } = await supabaseBrowser().storage.from(link.bucket).uploadToSignedUrl(link.path, link.token, file, { contentType: APK });
      if (error) throw new Error(error.message);
      setBusy("publishing");
      await post("/api/admin/app-releases", { versionName: name.trim(), versionCode: vc, path: link.path, fileName: file.name, bytes: file.size, sha256, notes, required });
    }, `Version ${name.trim()} is live. The download button now gives this file, and the app will offer the update.`);
    if (ok) { setFile(null); setName(""); setCode(String(vc + 1)); setNotes({}); setRequired(false); }
  };

  return (
    <section className="pdf-admin">
      <form className="pdf-form" onSubmit={(e) => { e.preventDefault(); publish(); }}>
        <h3>Publish a new version</h3>
        <div className="grid4">
          <label>APK file
            <input type="file" accept=".apk,application/vnd.android.package-archive" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          </label>
          <label>Version name
            <input placeholder="1.11.0" value={name} onChange={(e) => setName(e.target.value)} inputMode="decimal" />
          </label>
          <label>Version code
            <input placeholder={newest ? String(newest.version_code + 1) : "19"} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} inputMode="numeric" />
          </label>
          <label className="check">
            <input type="checkbox" checked={required} onChange={(e) => setRequired(e.target.checked)} /> Required update (users cannot skip it)
          </label>
        </div>
        <p className="mono muted" style={{ fontSize: 12, margin: "8px 0 12px" }}>
          Both numbers are in pubspec.yaml: <b>version: 1.11.0+19</b> → name 1.11.0, code 19. The file must be signed with your release key, or phones will refuse it as an update.
          {file && <> · Selected: {file.name} ({mb(file.size)})</>}
        </p>
        <div className="grid3">
          {LANGS.map(([l, label]) => (
            <label key={l}>What&apos;s new ({label})
              <textarea rows={3} value={notes[l] ?? ""} onChange={(e) => setNotes({ ...notes, [l]: e.target.value })} placeholder={l === "en" ? "• New: …\n• Fixed: …" : ""} />
            </label>
          ))}
        </div>
        <div className="pdf-admin-bar">
          <button className="btn solid" type="submit" disabled={Boolean(busy)}>{busy ? `${busy[0].toUpperCase()}${busy.slice(1)}…` : "Upload and publish"}</button>
          {msg && <span className={`mono ${msg.ok ? "ok" : "err"}`} role="status">{msg.text}</span>}
        </div>
      </form>

      <h2 style={{ marginTop: 32 }}>Versions</h2>
      <div className="table-wrap">
        <table className="admin-table">
          <thead><tr><th>Version</th><th>Published</th><th>File</th><th>What&apos;s new</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {releases.map((r, i) => (
              <tr key={r.id}>
                <td><b>{r.version_name}</b><br /><span className="muted">code {r.version_code}</span></td>
                <td>{when(r.created_at)}</td>
                <td><a href={r.url}>{r.file_name ?? "APK"}</a><br /><span className="muted">{mb(r.bytes)}</span><br />
                  <span className="mono muted" style={{ fontSize: 11 }} title={r.sha256 ?? ""}>SHA-256 {r.sha256?.slice(0, 16)}…</span></td>
                <td style={{ whiteSpace: "pre-line", maxWidth: 320 }}>{r.notes.en || <span className="muted">—</span>}</td>
                <td>
                  {!r.published ? <span className="pill">Hidden</span> : i === releases.findIndex((x) => x.published) ? <span className="pill on">Live</span> : <span className="pill">Older</span>}
                  {r.required && <><br /><span className="pill">Required</span></>}
                </td>
                <td className="row-actions">
                  <button className="btn small" type="button" disabled={Boolean(busy)}
                    onClick={() => run("saving", () => post("/api/admin/app-releases", { action: "update", id: r.id, required: !r.required }), r.required ? "No longer required." : "Marked required: phones below this version must update.")}>
                    {r.required ? "Make optional" : "Make required"}
                  </button>
                  <button className="btn small" type="button" disabled={Boolean(busy)}
                    onClick={() => run("saving", () => post("/api/admin/app-releases", { action: "update", id: r.id, published: !r.published }), r.published ? "Hidden: the previous version is offered again." : "Shown again.")}>
                    {r.published ? "Hide" : "Show"}
                  </button>
                  <button className="btn small danger" type="button" disabled={Boolean(busy)}
                    onClick={() => { if (confirm(`Delete version ${r.version_name} and its file? This cannot be undone.`)) run("deleting", () => post("/api/admin/app-releases", { action: "delete", id: r.id }), "Deleted."); }}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {!releases.length && <tr><td colSpan={6} className="muted">No versions yet. The download button on the website says “coming soon” until you publish one.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}

"use client";
import Link from "next/link";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { AUDIO_FILE_MAX, AUDIO_PATH } from "@/lib/gita-audio";

type Entry = { path: string; size: number; blob: () => Promise<Blob> };

/** Reads the list of files in a zip made without compression (audio is already compressed). */
async function readZip(f: File): Promise<Entry[]> {
  const tailStart = Math.max(0, f.size - 66000);
  const tail = new DataView(await f.slice(tailStart).arrayBuffer());
  let e = tail.byteLength - 22;
  while (e >= 0 && tail.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error("That is not a zip file.");
  const count = tail.getUint16(e + 10, true), size = tail.getUint32(e + 12, true), at = tail.getUint32(e + 16, true);
  const dir = new DataView(await f.slice(at, at + size).arrayBuffer());
  const out: Entry[] = [];
  for (let i = 0, p = 0; i < count; i++) {
    if (dir.getUint32(p, true) !== 0x02014b50) throw new Error("The zip file is damaged. Download it again.");
    const method = dir.getUint16(p + 10, true), len = dir.getUint32(p + 24, true), n = dir.getUint16(p + 28, true), x = dir.getUint16(p + 30, true), c = dir.getUint16(p + 32, true), local = dir.getUint32(p + 42, true);
    const path = new TextDecoder().decode(new Uint8Array(dir.buffer, p + 46, n));
    p += 46 + n + x + c;
    if (path.endsWith("/")) continue;
    if (method !== 0) throw new Error("This zip was repacked. Use the original zip file, without unzipping it.");
    out.push({ path, size: len, blob: async () => {
      const h = new DataView(await f.slice(local, local + 30).arrayBuffer());
      const start = local + 30 + h.getUint16(26, true) + h.getUint16(28, true);
      return f.slice(start, start + len, path.endsWith(".json") ? "application/json" : "audio/mpeg");
    } });
  }
  return out;
}

async function links(paths: string[]) {
  const r = await fetch("/api/admin/audio", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ paths }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || `Request failed (${r.status})`);
  return j as { bucket: string; links: { path: string; token: string }[] };
}

async function send(batch: Entry[]) {
  const by = new Map(batch.map((e) => [e.path, e]));
  const { bucket, links: ls } = await links(batch.map((e) => e.path));
  const store = supabaseBrowser().storage.from(bucket);
  await Promise.all(ls.map(async (l) => {
    const blob = await by.get(l.path)!.blob();
    const json = l.path.endsWith(".json");
    const { error } = await store.uploadToSignedUrl(l.path, l.token, blob, { contentType: json ? "application/json" : "audio/mpeg", cacheControl: json ? "300" : "31536000", upsert: true });
    if (error) throw new Error(error.message);
  }));
}

export default function AudioAdmin({ lang }: { lang: string }) {
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(0);
  const [total, setTotal] = useState(0);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const start = async (f: File) => {
    setBusy(true); setMsg(null); setDone(0); setTotal(0);
    try {
      const all = await readZip(f);
      if (!all.length || !all.every((e) => AUDIO_PATH.test(e.path) && e.size > 0 && e.size <= AUDIO_FILE_MAX)) throw new Error("This zip does not hold the Gita audio.");
      const ready = all.find((e) => e.path.endsWith("/ready.json"));
      const files = all.filter((e) => e !== ready);
      if (!ready) throw new Error("ready.json is missing from the zip. Download it again.");
      const { count } = JSON.parse(await (await ready.blob()).text());
      if (files.length !== count) throw new Error(`The zip has ${files.length} of ${count} audio files. Download it again.`);
      setTotal(files.length);
      // Skip what an earlier, interrupted upload already sent.
      const have = new Map<string, number>();
      await Promise.all([...new Set(files.map((e) => e.path.slice(0, e.path.lastIndexOf("/"))))].map(async (d) => {
        const r = await fetch(`/api/admin/audio?dir=${encodeURIComponent(d)}`, { cache: "no-store" });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.error || "Could not read the storage.");
        for (const x of j.files) have.set(`${d}/${x.name}`, x.size);
      }));
      const left = files.filter((e) => have.get(e.path) !== e.size);
      let n = files.length - left.length;
      setDone(n);
      for (let i = 0; i < left.length; i += 8) {
        const batch = left.slice(i, i + 8);
        for (let t = 1; ; t++) {
          try { await send(batch); break; } catch (e) { if (t === 3) throw e; await new Promise((r) => setTimeout(r, 1500 * t)); }
        }
        n += batch.length; setDone(n);
      }
      await send([ready]);
      setMsg({ ok: true, text: `All ${files.length} files are uploaded. The play buttons are on.` });
    } catch (e) {
      setMsg({ ok: false, text: `${(e as Error).message.replace(/\.$/, "")}. You can choose the same zip again; it carries on where it stopped.` });
    } finally { setBusy(false); }
  };

  return (
    <section className="pdf-admin">
      <div className="pdf-form">
        <h3>Upload the audio</h3>
        <label>Audio zip (gita-audio-hindi-v1.zip)
          <input type="file" accept=".zip,application/zip" disabled={busy} onChange={(e) => { const f = e.target.files?.[0]; if (f) start(f); e.target.value = ""; }} />
        </label>
        {total > 0 && <p><progress value={done} max={total} style={{ width: "100%" }} aria-label="Upload progress" /><br /><span className="mono">{done} / {total} files{busy ? " · keep this page open" : ""}</span></p>}
        {busy && total === 0 && <p className="mono">Reading the zip…</p>}
        {msg && <p className={`mono ${msg.ok ? "ok" : "err"}`} role="status">{msg.text} {msg.ok && <Link href={`/${lang}/gita/1`}>Listen to Chapter 1 →</Link>}</p>}
      </div>
    </section>
  );
}

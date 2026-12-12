// Shared by upload-data.mjs and fetch-data.mjs: env loading, the Supabase client and the list of folders
// whose files live in Supabase Storage (private bucket "content") instead of in the repository.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

export const ROOT = process.cwd();
export const BUCKET = "content";
export const FOLDERS = ["ramayana", "mahabharata"]; // under data/
export const MANIFEST = "data/manifest.json";

export function loadEnv() {
  for (const f of [".env", ".env.local"]) {
    const p = path.join(ROOT, f);
    if (!fs.existsSync(p)) continue;
    for (const line of fs.readFileSync(p, "utf8").split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
      if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
  return { url: process.env.NEXT_PUBLIC_SUPABASE_URL, key: process.env.SUPABASE_SERVICE_ROLE_KEY };
}

export function walk(dir, base = dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, base, out);
    else if (e.name.endsWith(".json")) out.push(path.relative(base, p).split(path.sep).join("/"));
  }
  return out;
}

export const sha1 = (buf) => crypto.createHash("sha1").update(buf).digest("hex");

export async function pool(items, n, fn) {
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => {
    while (i < items.length) { const k = i++; await fn(items[k], k); }
  }));
}

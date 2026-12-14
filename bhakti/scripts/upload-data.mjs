// ONE-TIME (and whenever the Ramayana/Mahabharata texts change): uploads data/ramayana and data/mahabharata
// to the private Supabase Storage bucket "content", plus a manifest. After this, those folders no longer need
// to be in GitHub or in the zip: every build downloads them again (scripts/fetch-data.mjs).
//
//   npm run upload:data                     -> uploads from this project's data/ folder
//   npm run upload:data -- D:\old-bhakti    -> uploads from another copy of the project that still has them
//
// Runs on your computer with NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY from .env.local.
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { BUCKET, FOLDERS, loadEnv, pool, sha1, walk } from "./data-common.mjs";

const { url, key } = loadEnv();
if (!url || !key) { console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local."); process.exit(1); }
const src = path.resolve(process.argv.slice(2).find((a) => !a.startsWith("--")) || ".");
const dataDir = fs.existsSync(path.join(src, "data")) ? path.join(src, "data") : src;
const sb = createClient(url, key, { auth: { persistSession: false } });

const { data: buckets } = await sb.storage.listBuckets();
if (!buckets?.some((b) => b.name === BUCKET)) {
  const { error } = await sb.storage.createBucket(BUCKET, { public: false, fileSizeLimit: "20MB", allowedMimeTypes: ["application/json"] });
  if (error) { console.error("Could not create bucket:", error.message); process.exit(1); }
  console.log(`Created private bucket "${BUCKET}".`);
}

const files = [];
for (const folder of FOLDERS) {
  const dir = path.join(dataDir, folder);
  if (!fs.existsSync(dir)) { console.error(`Not found: ${dir}\nPoint this at a copy of the project that still has data/${folder}.`); process.exit(1); }
  for (const rel of walk(dir)) files.push(`${folder}/${rel}`);
}
const manifest = { updated: new Date().toISOString(), files: [] };
let done = 0;
await pool(files, 6, async (rel) => {
  const buf = fs.readFileSync(path.join(dataDir, rel));
  const { error } = await sb.storage.from(BUCKET).upload(rel, buf, { contentType: "application/json", upsert: true });
  if (error) { console.error(`\n${rel}: ${error.message}`); process.exit(1); }
  manifest.files.push({ path: rel, size: buf.length, sha1: sha1(buf) });
  process.stdout.write(`\r${++done}/${files.length} files`);
});
manifest.files.sort((a, b) => a.path.localeCompare(b.path));
const { error } = await sb.storage.from(BUCKET).upload("manifest.json", Buffer.from(JSON.stringify(manifest)), { contentType: "application/json", upsert: true });
if (error) { console.error("\nmanifest:", error.message); process.exit(1); }
const mb = manifest.files.reduce((s, f) => s + f.size, 0) / 1e6;
console.log(`\nDone: ${files.length} files (${mb.toFixed(1)} MB) are in Supabase. You can now leave data/ramayana and data/mahabharata out of GitHub.`);

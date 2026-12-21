// Runs before every build (and before `npm run dev`): downloads the Ramayana and Mahabharata texts from the
// private Supabase Storage bucket "content" into data/, skipping files that are already up to date.
// On Vercel it uses the same NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY the site already has.
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { BUCKET, FOLDERS, ROOT, loadEnv, pool, sha1 } from "./data-common.mjs";

const DATA = path.join(ROOT, "data");
const haveLocal = FOLDERS.every((f) => fs.existsSync(path.join(DATA, f)));
const { url, key } = loadEnv();
if (!url || !key) {
  if (haveLocal) { console.log("fetch-data: no Supabase keys; using the texts already in data/."); process.exit(0); }
  console.error("fetch-data: data/ramayana and data/mahabharata are missing and NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are not set.");
  process.exit(1);
}
const sb = createClient(url, key, { auth: { persistSession: false } });
const { data: mblob, error: merr } = await sb.storage.from(BUCKET).download("manifest.json");
if (merr || !mblob) {
  if (haveLocal) { console.log(`fetch-data: no manifest in bucket "${BUCKET}" yet (run npm run upload:data once); using local texts.`); process.exit(0); }
  console.error(`fetch-data: could not read ${BUCKET}/manifest.json (${merr?.message ?? "missing"}). Run "npm run upload:data" once from a copy that has the texts.`);
  process.exit(1);
}
const manifest = JSON.parse(Buffer.from(await mblob.arrayBuffer()).toString("utf8"));
const todo = manifest.files.filter((f) => {
  const p = path.join(DATA, f.path);
  if (!fs.existsSync(p)) return true;
  const buf = fs.readFileSync(p);
  return buf.length !== f.size || sha1(buf) !== f.sha1;
});
if (!todo.length) { console.log(`fetch-data: ${manifest.files.length} files up to date.`); process.exit(0); }
let done = 0;
await pool(todo, 8, async (f) => {
  for (let attempt = 1; ; attempt++) {
    const { data, error } = await sb.storage.from(BUCKET).download(f.path);
    if (!error && data) {
      const buf = Buffer.from(await data.arrayBuffer());
      if (sha1(buf) !== f.sha1) throw new Error(`checksum mismatch: ${f.path}`);
      fs.mkdirSync(path.dirname(path.join(DATA, f.path)), { recursive: true });
      fs.writeFileSync(path.join(DATA, f.path), buf);
      break;
    }
    if (attempt >= 3) { console.error(`\nfetch-data: ${f.path}: ${error?.message}`); process.exit(1); }
    await new Promise((r) => setTimeout(r, 1000 * attempt));
  }
  process.stdout.write(`\rfetch-data: ${++done}/${todo.length}`);
});
console.log(`\nfetch-data: downloaded ${todo.length} files.`);

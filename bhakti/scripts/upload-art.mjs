// Uploads the Ramayana, Mahabharata and Katha (children's stories) paintings (NNN = a sarga or section; xNNN = an extra painting for a
// Dutt section with no matching sarga) to the public Supabase Storage bucket "art".
//
//   npm run upload:art                      -> uploads from public/img (ramayana/ and mahabharata/)
//   npm run upload:art -- D:\bhakti-art     -> uploads from another folder holding ramayana/ and mahabharata/
//   npm run upload:art -- D:\bhakti-art --force   -> re-uploads files that are already in the bucket
//
// Runs on your own computer. It reads NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY from .env.local
// (or your system environment). The service-role key never leaves your machine and is not used by the site.
// Safe to run again: files already in the bucket are skipped, so an interrupted upload just continues.
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const root = process.cwd();
const args = process.argv.slice(2);
const force = args.includes("--force");
const src = path.resolve(args.find((a) => !a.startsWith("--")) || path.join(root, "public", "img"));
const BUCKET = "art";
const EPICS = ["ramayana", "mahabharata", "katha"];
const CONCURRENCY = 8;

// --- env: system environment first (like Next.js), then .env files ---
for (const f of [".env", ".env.local"]) {
  const p = path.join(root, f);
  if (!fs.existsSync(p)) continue;
  for (const line of fs.readFileSync(p, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local. Add both, then run again.");
  process.exit(1);
}
const sb = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

// --- collect files: <epic>/<book>/NNN.svg and <epic>/<book>/thumb/NNN.webp only ---
const files = [];
for (const epic of EPICS) {
  const dir = path.join(src, epic);
  if (!fs.existsSync(dir)) { console.log(`(no ${epic}/ folder in ${src} — skipped)`); continue; }
  for (const book of fs.readdirSync(dir)) {
    const bdir = path.join(dir, book);
    if (!fs.statSync(bdir).isDirectory()) continue;
    for (const f of fs.readdirSync(bdir)) if (/^x?\d{3}\.svg$/.test(f)) files.push({ local: path.join(bdir, f), key: `${epic}/${book}/${f}`, type: "image/svg+xml" });
    const tdir = path.join(bdir, "thumb");
    if (fs.existsSync(tdir)) for (const f of fs.readdirSync(tdir)) if (/^x?\d{3}\.webp$/.test(f)) files.push({ local: path.join(tdir, f), key: `${epic}/${book}/thumb/${f}`, type: "image/webp" });
  }
}
if (!files.length) {
  console.error(`No paintings found in ${src}. Point the script at the folder that contains ramayana/ and mahabharata/.`);
  process.exit(1);
}
console.log(`Found ${files.length} files in ${src}`);

// --- bucket: public (anyone can view), only SVG/WebP, small files ---
const bucketOpts = { public: true, allowedMimeTypes: ["image/svg+xml", "image/webp"], fileSizeLimit: "2MB" };
const { data: existing } = await sb.storage.getBucket(BUCKET);
if (!existing) {
  const { error } = await sb.storage.createBucket(BUCKET, bucketOpts);
  if (error) { console.error("Could not create bucket:", error.message); process.exit(1); }
  console.log(`Created public bucket "${BUCKET}"`);
} else {
  const { error } = await sb.storage.updateBucket(BUCKET, bucketOpts);
  if (error) console.warn("Could not update bucket settings:", error.message);
}

// --- skip what's already there (list each folder once) ---
const already = new Set();
if (!force) {
  const folders = [...new Set(files.map((f) => f.key.slice(0, f.key.lastIndexOf("/"))))];
  for (const folder of folders) {
    for (let offset = 0; ; offset += 1000) {
      const { data, error } = await sb.storage.from(BUCKET).list(folder, { limit: 1000, offset });
      if (error || !data?.length) break;
      for (const o of data) if (o.id) already.add(`${folder}/${o.name}`);
      if (data.length < 1000) break;
    }
  }
}
const todo = files.filter((f) => !already.has(f.key));
console.log(`${already.size ? `${files.length - todo.length} already uploaded, ` : ""}${todo.length} to upload`);

// --- upload ---
let done = 0, failed = [];
async function put(f) {
  const body = fs.readFileSync(f.local);
  for (let attempt = 1; attempt <= 3; attempt++) {
    const { error } = await sb.storage.from(BUCKET).upload(f.key, body, { contentType: f.type, upsert: true, cacheControl: "2592000" });
    if (!error) return;
    if (attempt === 3) failed.push(`${f.key}: ${error.message}`);
    else await new Promise((r) => setTimeout(r, 1000 * attempt));
  }
}
const queue = [...todo];
await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
  for (let f; (f = queue.shift()); ) {
    await put(f);
    if (++done % 100 === 0 || done === todo.length) process.stdout.write(`\r  ${done}/${todo.length}`);
  }
}));
if (todo.length) process.stdout.write("\n");

// --- check one file is served as an image ---
const sample = files.find((f) => f.type === "image/svg+xml");
const pub = sb.storage.from(BUCKET).getPublicUrl(sample.key).data.publicUrl;
try {
  const r = await fetch(pub, { method: "HEAD" });
  console.log(`Check: ${pub} -> ${r.status} ${r.headers.get("content-type")}`);
} catch (e) {
  console.log(`Check skipped (${e.message}). Open ${pub} in a browser to confirm.`);
}

if (failed.length) {
  console.error(`\n${failed.length} files failed:\n  ` + failed.slice(0, 20).join("\n  ") + "\nRun the same command again to retry them.");
  process.exit(1);
}
console.log("All paintings are in Supabase. The site now loads them from there.");

// Loads the Katha stories (supabase/katha/seed.json, built by scripts/katha-build.py) into the
// Supabase table public.katha_stories. Run it whenever the stories change:
//
//   npm run seed:katha              adds stories that are not in the database yet (keeps your admin edits)
//   npm run seed:katha -- --force   overwrites every story with the version in seed.json
//
// Runs on your own computer with NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY from .env.local.
// Safe to repeat: without --force, stories already in the database are left alone.
// (Alternative: paste supabase/katha/seed.sql into Supabase → SQL Editor and run it.)
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const root = process.cwd();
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
const rows = JSON.parse(fs.readFileSync(path.join(root, "supabase", "katha", "seed.json"), "utf8"));
const sb = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

const force = process.argv.includes("--force");
let done = 0;
for (let i = 0; i < rows.length; i += 4) {
  const chunk = rows.slice(i, i + 4);
  const { error } = await sb.from("katha_stories").upsert(chunk, { onConflict: "slug", ignoreDuplicates: !force });
  if (error) {
    console.error("Failed:", error.message);
    if (/katha_stories/.test(error.message)) console.error("Run supabase/katha.sql in the SQL Editor first.");
    process.exit(1);
  }
  done += chunk.length;
  process.stdout.write(`\r${done}/${rows.length} stories`);
}
console.log(force ? `\nDone. ${rows.length} stories written (existing ones overwritten).` : `\nDone. New stories added; ${rows.length} checked. Stories you edited in the admin were not touched (use --force to overwrite them).`);

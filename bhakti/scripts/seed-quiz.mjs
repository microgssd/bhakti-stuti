// Loads the Gyan Pariksha questions (supabase/quiz/seed.json, built by scripts/quiz-build.py) into the
// Supabase table public.quiz_questions. Run once after applying supabase/gyan-pariksha.sql, and again
// whenever the questions change:
//
//   npm run seed:quiz
//
// Runs on your own computer with NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY from .env.local.
// Safe to repeat: rows are matched on (rank, test, pos) and updated in place.
// (Alternative: paste supabase/quiz/seed.sql into Supabase → SQL Editor and run it.)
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
const rows = JSON.parse(fs.readFileSync(path.join(root, "supabase", "quiz", "seed.json"), "utf8"));
const sb = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

let done = 0;
for (let i = 0; i < rows.length; i += 100) {
  const chunk = rows.slice(i, i + 100);
  const { error } = await sb.from("quiz_questions").upsert(chunk, { onConflict: "rank,test,pos" });
  if (error) {
    console.error("Failed:", error.message);
    if (/quiz_questions/.test(error.message)) console.error("Run supabase/gyan-pariksha.sql in the SQL Editor first.");
    process.exit(1);
  }
  done += chunk.length;
  process.stdout.write(`\r${done}/${rows.length} questions`);
}
console.log("\nDone. Gyan Pariksha has", rows.length, "questions in 9 ranks x 5 tests.");

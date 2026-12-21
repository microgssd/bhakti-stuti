// Runs after `next build` (npm "postbuild"). Next.js attaches every file in data/ to every server function, because
// lib/content.ts reads from data/ by a computed name. That made each of the ~90 functions about 45 MB, and big
// functions start slower on Vercel. This keeps the big files only where they are read:
//   data/ramayana/**      -> the Ramayana pages and Shree AI
//   data/mahabharata/**   -> the Mahabharata pages and Shree AI
//   data/search-index.json -> Shree AI (search across all texts)
// Everything else (Gita, Chalisa, Vastu, small JSON files) stays with every function.
import fs from "node:fs";
import path from "node:path";

const SERVER = path.join(process.cwd(), ".next", "server");
if (!fs.existsSync(SERVER)) process.exit(0);

const BIG = [
  { re: /(^|\/)data\/ramayana\//, keep: (r) => /^app\/\[lang\]\/ramayana(\/|$)/.test(r) || /^app\/api\/shree(\/|$)/.test(r) },
  { re: /(^|\/)data\/mahabharata\//, keep: (r) => /^app\/\[lang\]\/mahabharata(\/|$)/.test(r) || /^app\/api\/shree(\/|$)/.test(r) },
  { re: /(^|\/)data\/search-index\.json$/, keep: (r) => /^app\/api\/shree(\/|$)/.test(r) },
];

function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (e.name.endsWith(".nft.json")) yield p;
  }
}

let trimmed = 0, dropped = 0;
for (const file of walk(SERVER)) {
  const route = path.relative(SERVER, file).split(path.sep).join("/");
  const trace = JSON.parse(fs.readFileSync(file, "utf8"));
  const files = trace.files.filter((f) => {
    const n = f.split(path.sep).join("/");
    return !BIG.some((b) => b.re.test(n) && !b.keep(route));
  });
  if (files.length !== trace.files.length) {
    dropped += trace.files.length - files.length;
    trimmed++;
    fs.writeFileSync(file, JSON.stringify({ ...trace, files }));
  }
}
console.log(`trim-traces: ${trimmed} server functions trimmed (${dropped} big data files left out where they are not read).`);

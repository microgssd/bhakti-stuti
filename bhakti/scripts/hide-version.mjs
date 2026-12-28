// Runs after `next build` (npm "postbuild"). The browser files name the exact Next.js version; nothing uses it, and it
// only helps people who look for sites with a known weakness. This blanks it.
import fs from "node:fs";
import path from "node:path";

const dir = path.join(process.cwd(), ".next", "static", "chunks");
const { version } = JSON.parse(fs.readFileSync(path.join(process.cwd(), "node_modules", "next", "package.json"), "utf8"));
let n = 0;
for (const f of fs.existsSync(dir) ? fs.readdirSync(dir, { recursive: true }) : []) {
  const p = path.join(dir, String(f));
  if (!p.endsWith(".js")) continue;
  const s = fs.readFileSync(p, "utf8");
  const out = s.replaceAll(`"${version}"`, '""');
  if (out !== s) { fs.writeFileSync(p, out); n++; }
}
console.log(`hide-version: version removed from ${n} browser files.`);

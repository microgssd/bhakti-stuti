// Imports the complete Sanskrit Valmiki Ramayana by sarga from the csy20/valmiki-ramayana dataset
// (text from Sanskrit Wikisource, CC BY-SA 4.0; the original text is public domain). Only the Sanskrit is used.
// Usage: node scripts/import-valmiki-sa.mjs /path/to/valmiki-ramayana/data
import fs from "node:fs";
import path from "node:path";

const src = process.argv[2];
if (!src || !fs.existsSync(src)) { console.error("Give the path to the dataset's data/ folder"); process.exit(1); }
const MAP = [["bala", "01-bala"], ["ayodhya", "02-ayodhya"], ["aranya", "03-aranya"], ["kishkindha", "04-kishkindha"], ["sundara", "05-sundara"], ["yuddha", "06-yuddha"], ["uttara", "07-uttara"]];

let verses = 0, sargaCount = 0;
for (const [slug, dir] of MAP) {
  const files = fs.readdirSync(path.join(src, dir)).filter((f) => f.endsWith(".json")).sort();
  const sargas = files.map((f) => {
    const d = JSON.parse(fs.readFileSync(path.join(src, dir, f), "utf8"));
    const vs = (d.verses ?? []).filter((v) => v.sa).map((v) => ({ n: v.n, sa: String(v.sa).trim() }));
    verses += vs.length;
    return { n: d.sarga, verses: vs, rev: d.sa_source?.revid ?? null };
  }).sort((a, b) => a.n - b.n);
  sargaCount += sargas.length;
  fs.writeFileSync(path.join("data/ramayana/sa", `${slug}.json`), JSON.stringify({ slug, sargas }));
  console.log(`${slug.padEnd(11)} ${sargas.length} sargas, ${sargas.reduce((s, x) => s + x.verses.length, 0)} shlokas`);
}
console.log(`total ${sargaCount} sargas, ${verses} shlokas`);

// Imports Tulsidas's Shri Ramcharitmanas (Awadhi, Devanagari) from the WirelessAlien/Ramcharitmanas dataset
// (Unlicense / public domain, text from IIT Kanpur's Ramcharitmanas site).
// Usage: node scripts/import-manas.mjs /path/to/Ramcharitmanas/main/data/verses
import fs from "node:fs";
import path from "node:path";

const src = process.argv[2];
if (!src || !fs.existsSync(src)) { console.error("Give the path to main/data/verses"); process.exit(1); }

// Site kanda slug ← dataset file, with the Manas name of each kand.
const MAP = [
  ["bala", "balkanda", "बालकाण्ड"], ["ayodhya", "ayodhyakanda", "अयोध्याकाण्ड"], ["aranya", "aranyakanda", "अरण्यकाण्ड"],
  ["kishkindha", "kishkindhakanda", "किष्किन्धाकाण्ड"], ["sundara", "sundarkanda", "सुन्दरकाण्ड"], ["yuddha", "lankakanda", "लंकाकाण्ड"],
  ["uttara", "uttarakanda", "उत्तरकाण्ड"],
];
const TYPES = { "चौपाई": "chaupai", "दोहा/सोरठा": "doha", "छंद": "chhand", "श्लोक": "shloka" };

let total = 0;
for (const [slug, file, title] of MAP) {
  const rows = JSON.parse(fs.readFileSync(path.join(src, `${file}.json`), "utf8"));
  // The dataset stores section numbers as decimals (5.10 → 5.1), so number sections by position.
  const sections = rows.map((row, i) => {
    const blocks = [];
    let cur = null;
    for (const raw of String(row.content).replace(/\r/g, "").split("\n")) {
      const line = raw.trim();
      if (!line) continue;
      if (TYPES[line]) { cur = { type: TYPES[line], lines: [] }; blocks.push(cur); continue; }
      if (!cur) { cur = { type: "chaupai", lines: [] }; blocks.push(cur); }
      // Normalise spacing, double danda, and Latin digits (doha numbers) to Devanagari digits.
      cur.lines.push(line.replace(/\s+/g, " ").replace(/।।/g, "॥").replace(/\s*॥/g, " ॥").replace(/॥\s*(\d+)\s*॥/g, "॥$1॥").replace(/[0-9]/g, (d) => "०१२३४५६७८९"[Number(d)]));
    }
    return { n: i + 1, blocks: blocks.filter((b) => b.lines.length) };
  });
  total += sections.length;
  fs.writeFileSync(path.join("data/ramayana/manas", `${slug}.json`), JSON.stringify({ slug, title, sections }));
  console.log(`${slug.padEnd(11)} ${title}  ${sections.length} sections`);
}
console.log(`total ${total} sections`);

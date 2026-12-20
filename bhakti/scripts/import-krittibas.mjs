// Import the Krittibasi Ramayan (Bangla) into data/ramayana/krittibas.json.
//
//   npm run import:krittibas -- <file.txt|file.json> [--replace]
//
// TXT format (UTF-8). Kanda headings are lines starting with "#" or a line that is only a kanda name;
// section (pala) headings start with "##". Everything else is the poem text.
//
//   # আদিকাণ্ড
//   ## শ্রীরামের জন্ম
//   ...lines of the poem...
//   ## ...next section...
//   # অযোধ্যাকাণ্ড
//
// If a kanda has no "##" headings, it is split into sections of about 40 lines.
// Kandas in the file replace the same kandas already imported; others are kept (use --replace to start fresh).
import fs from "node:fs";
import path from "node:path";

const [file, ...flags] = process.argv.slice(2);
if (!file) {
  console.error("Usage: npm run import:krittibas -- <file.txt|file.json> [--replace]");
  process.exit(1);
}
const OUT = path.join(process.cwd(), "data", "ramayana", "krittibas.json");

const KANDAS = [
  ["bala", /আদি|বাল/],
  ["ayodhya", /অযোধ্যা/],
  ["aranya", /অরণ্য/],
  ["kishkindha", /কিষ্কিন্ধ্যা|কিষ্কিন্ধা/],
  ["sundara", /সুন্দর/],
  ["yuddha", /লঙ্কা|যুদ্ধ/],
  ["uttara", /উত্তর/],
];
const slugFor = (name) => KANDAS.find(([, re]) => re.test(name))?.[0];
const isBareKanda = (line) => /^[^\s]{0,8}\s*(কাণ্ড|কান্ড)\s*$/.test(line) && slugFor(line);

function parseTxt(raw) {
  const kandas = {};
  let cur = null, sec = null;
  const startKanda = (name) => {
    const slug = slugFor(name);
    if (!slug) { console.warn(`  ! skipped unknown kanda heading: ${name}`); cur = null; return; }
    cur = kandas[slug] = { title: name.trim(), sections: [], loose: [] };
    sec = null;
  };
  for (const rawLine of raw.replace(/^﻿/, "").split(/\r?\n/)) {
    const line = rawLine.trimEnd();
    if (/^##\s*/.test(line)) {
      if (!cur) continue;
      sec = { n: cur.sections.length + 1, title: line.replace(/^##\s*/, "").trim(), lines: [] };
      cur.sections.push(sec);
    } else if (/^#\s*/.test(line) || isBareKanda(line.trim())) {
      startKanda(line.replace(/^#\s*/, ""));
    } else if (cur) {
      (sec ? sec.lines : cur.loose).push(line);
    }
  }
  for (const k of Object.values(kandas)) {
    if (k.sections.length === 0) {
      // no "##" headings: chunk by ~40 non-empty lines
      const lines = k.loose.filter((l) => l.trim());
      for (let i = 0; i < lines.length; i += 40) k.sections.push({ n: k.sections.length + 1, title: "", lines: lines.slice(i, i + 40) });
    }
    k.sections = k.sections.map((s) => ({ n: s.n, title: s.title, text: s.lines.join("\n").replace(/\n{3,}/g, "\n\n").trim() })).filter((s) => s.text);
    k.sections.forEach((s, i) => (s.n = i + 1));
    delete k.loose;
  }
  return kandas;
}

const raw = fs.readFileSync(file, "utf8");
const incoming = file.endsWith(".json") ? JSON.parse(raw).kandas ?? JSON.parse(raw) : parseTxt(raw);
const existing = !flags.includes("--replace") && fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")).kandas : {};
const kandas = { ...existing, ...incoming };
fs.writeFileSync(OUT, JSON.stringify({ source: "Krittibasi Ramayan — Krittibas Ojha (15th c.), public domain", kandas }, null, 1));
for (const [slug, k] of Object.entries(incoming)) console.log(`  ${slug.padEnd(11)} ${k.title} — ${k.sections.length} sections`);
console.log(`Saved ${path.relative(process.cwd(), OUT)}. Restart "npm run dev" to see it.`);

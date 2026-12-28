// Import Hindi or Bangla translations into the site's data.
//
// Usage:
//   node scripts/import-translations.mjs <gita|chalisa|ramayana|mahabharata> <hi|bn> <file> [--draft]
//
// Accepted file formats (one entry per reference):
//   .json            {"2.47": "text", "2.48": "text"}   or   [{"ref":"2.47","text":"..."}]
//   .csv / .tsv      ref,text   (header row optional; quote text that contains commas)
//   .txt / .md       lines starting with the reference, e.g.  "2.47  text…"  "2.47 | text…"  "२.४७ text…"
//                    Text continues on following lines until the next reference, so whole paragraphs work.
//
// References: gita "chapter.verse" (2.47) · chalisa chaupai number (1–40; "d1","d2" opening dohas, "d3" closing)
//             ramayana "book.canto" (5.15) · mahabharata "book.section" (5.33)
// Gita translations are marked as reviewed ("human") unless you pass --draft.
import fs from "node:fs";
import path from "node:path";

const [target, lang, file, flag] = process.argv.slice(2);
if (!["gita", "chalisa", "ramayana", "mahabharata"].includes(target) || !["hi", "bn"].includes(lang) || !file) {
  console.error("Usage: node scripts/import-translations.mjs <gita|chalisa|ramayana|mahabharata> <hi|bn> <file> [--draft]");
  process.exit(1);
}
const DATA = path.join(process.cwd(), "data");
const read = (p) => JSON.parse(fs.readFileSync(path.join(DATA, p), "utf8"));
const write = (p, o) => fs.writeFileSync(path.join(DATA, p), JSON.stringify(o));

// Devanagari / Bengali digits -> ASCII
const ascii = (s) => s.replace(/[०-९]/g, (d) => "०१२३४५६७८९".indexOf(d)).replace(/[০-৯]/g, (d) => "০১২৩৪৫৬৭৮৯".indexOf(d));

function parse(fileName) {
  const raw = fs.readFileSync(fileName, "utf8").replace(/^﻿/, "");
  const ext = path.extname(fileName).toLowerCase();
  const map = new Map();
  if (ext === ".json") {
    const j = JSON.parse(raw);
    if (Array.isArray(j)) for (const o of j) map.set(ascii(String(o.ref)).trim(), String(o.text ?? o[lang] ?? ""));
    else for (const [k, v] of Object.entries(j)) map.set(ascii(k).trim(), String(v));
    return map;
  }
  if (ext === ".csv" || ext === ".tsv") {
    const sep = ext === ".tsv" ? "\t" : ",";
    const rows = [];
    let row = [], cell = "", q = false;
    for (let i = 0; i < raw.length; i++) {
      const ch = raw[i];
      if (q) { if (ch === '"' && raw[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') q = false; else cell += ch; }
      else if (ch === '"') q = true;
      else if (ch === sep) { row.push(cell); cell = ""; }
      else if (ch === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
      else if (ch !== "\r") cell += ch;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    for (const r of rows) {
      const ref = ascii(r[0] ?? "").trim();
      if (/^(d?\d+)(\.\d+)?$/.test(ref)) map.set(ref, r.slice(1).join(sep).trim());
    }
    return map;
  }
  // text: a reference at the start of a line opens a new entry
  const head = /^\s*(?:BG|Gita|Verse|श्लोक|শ্লোক)?\s*([dD]?[0-9०-९০-৯]+(?:[.:][0-9०-९০-৯]+)?)\s*[|:\-–—.)]*\s*(.*)$/;
  let cur = null;
  for (const line of raw.split(/\r?\n/)) {
    const m = line.match(head);
    if (m && (m[1].includes(".") || m[1].includes(":") || target === "chalisa")) {
      cur = ascii(m[1]).replace(":", ".").toLowerCase();
      map.set(cur, m[2].trim());
    } else if (cur && line.trim()) {
      map.set(cur, (map.get(cur) + "\n" + line.trim()).trim());
    }
  }
  return map;
}

const entries = parse(file);
let ok = 0;
const missing = [];

if (target === "gita") {
  const byCh = new Map();
  for (const [ref, text] of entries) {
    const [c, v] = ref.split(".").map(Number);
    const f = `gita/ch-${String(c).padStart(2, "0")}.json`;
    if (!fs.existsSync(path.join(DATA, f))) { missing.push(ref); continue; }
    if (!byCh.has(f)) byCh.set(f, read(f));
    const verse = byCh.get(f).verses[v - 1];
    if (!verse || !text) { missing.push(ref); continue; }
    verse[lang] = text;
    verse.origin[lang] = flag === "--draft" ? "generated" : "human";
    ok++;
  }
  for (const [f, o] of byCh) write(f, o);
} else if (target === "chalisa") {
  const c = read("chalisa.json");
  for (const [ref, text] of entries) {
    const line = ref === "d1" ? c.opening[0] : ref === "d2" ? c.opening[1] : ref === "d3" ? c.closing[0] : c.chaupai[Number(ref) - 1];
    if (!line || !text) { missing.push(ref); continue; }
    line[lang] = text; ok++;
  }
  write("chalisa.json", c);
} else {
  const index = read(target === "ramayana" ? "ramayana/kandas.json" : "mahabharata/parvas.json");
  const files = new Map();
  for (const [ref, text] of entries) {
    const [b, n] = ref.split(".").map(Number);
    const entry = index.find((x) => x.book === b);
    if (!entry) { missing.push(ref); continue; }
    const f = `${target}/${entry.slug}.json`;
    if (!files.has(f)) files.set(f, read(f));
    const list = target === "ramayana" ? files.get(f).cantos : files.get(f).sections;
    const item = list.find((x) => x.n === n);
    if (!item || !text) { missing.push(ref); continue; }
    item[lang] = target === "ramayana" ? text : text.split(/\n\s*\n|\n/).map((p) => p.trim()).filter(Boolean);
    ok++;
  }
  for (const [f, o] of files) write(f, o);
}

console.log(`Imported ${ok} ${lang} entries into ${target}.`);
if (missing.length) console.log(`Skipped ${missing.length} references that don't exist: ${missing.slice(0, 20).join(", ")}${missing.length > 20 ? "…" : ""}`);
console.log("Run `npm run build` (or restart `npm run dev`) to see them on the site.");

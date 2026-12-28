// Builds data/search-index.json used by Shree AI for retrieval.
// Run automatically before `next build` (see package.json "prebuild").
import fs from "node:fs";
import path from "node:path";
import MiniSearch from "minisearch";
import { SEARCH_OPTIONS } from "../lib/search-options.mjs";
if (process.argv.includes("--if-missing") && fs.existsSync(path.join(process.cwd(), "data", "search-index.json"))) { console.log("search index: already built"); process.exit(0); }

const DATA = path.join(process.cwd(), "data");
const read = (p) => JSON.parse(fs.readFileSync(path.join(DATA, p), "utf8"));
const docs = [];

// Gita: one document per verse.
for (const ch of read("gita/chapters.json")) {
  const verses = read(`gita/ch-${String(ch.n).padStart(2, "0")}.json`).verses;
  for (const v of verses) {
    docs.push({ id: `BG ${v.ref}`, cite: `BG ${v.ref}`, type: "gita", title: `${ch.translit} ${ch.en}`, text: `${v.en} ${v.iast}` });
  }
}

// Ramayana: Griffith cantos split into ~40-line chunks.
for (const k of read("ramayana/kandas.json")) {
  const full = read(`ramayana/${k.slug}.json`);
  for (const c of full.cantos) {
    const lines = c.text.split("\n");
    for (let i = 0, part = 0; i < lines.length; i += 40, part++) {
      const cite = `RAM ${k.book}.${c.n}`;
      docs.push({ id: `${cite}#${part}`, cite, type: "ramayana", title: `${k.en} ${c.title}`, text: lines.slice(i, i + 40).join(" "), l0: i, l1: Math.min(i + 40, lines.length) });
    }
  }
}

// Ramayana: Dutt's English prose sections, ~6 paragraphs a chunk (covers what Griffith left out, and the Uttara Kanda).
for (const k of read("ramayana/kandas.json")) {
  let full; try { full = read(`ramayana/dutt/${k.slug}.json`); } catch { continue; }
  for (const s of full.sections) {
    for (let i = 0, part = 0; i < s.paras.length; i += 6, part++) {
      const cite = `DUTT ${k.book}.${s.n}`;
      docs.push({ id: `${cite}#${part}`, cite, type: "ramayana", title: `${k.en} (Dutt) ${s.title}`, text: s.paras.slice(i, i + 6).join(" "), l0: i, l1: Math.min(i + 6, s.paras.length) });
    }
  }
}

// Mahabharata: Ganguli sections split into ~350-word chunks of whole paragraphs.
for (const p of read("mahabharata/parvas.json")) {
  const full = read(`mahabharata/${p.slug}.json`);
  for (const s of full.sections) {
    // Bhishma Parva sections 25–42 are the Bhagavad Gita itself, already indexed verse by verse.
    if (p.book === 6 && s.n >= 25 && s.n <= 42) continue;
    const cite = `MBH ${p.book}.${s.n}`;
    let start = 0, words = 0, part = 0;
    s.paras.forEach((para, i) => {
      words += para.split(/\s+/).length;
      const last = i === s.paras.length - 1;
      if (words >= 350 || last) {
        docs.push({ id: `${cite}#${part}`, cite, type: "mahabharata", title: p.en, text: s.paras.slice(start, i + 1).join(" "), p0: start, p1: i + 1 });
        start = i + 1; words = 0; part++;
      }
    });
  }
}

// Vastu and Chalisa.
const vastu = read("vastu.json");
for (const d of vastu.directions) docs.push({ id: `VASTU ${d.code}`, cite: `VASTU ${d.code}`, type: "vastu", title: `${d.name.en} ${d.room.en}`, text: `${d.element.en} ${d.text.en}` });
const VASTU_SYN = {
  pooja: "puja mandir prayer room temple shrine thakur ghar worship altar ishanya",
  kitchen: "cooking stove agni rasoi",
  bedroom: "sleep bed master bedroom",
  entrance: "main door gate entry",
  study: "office work desk reading",
  bathroom: "toilet washroom",
};
for (const r of vastu.rooms) docs.push({ id: `VASTU ${r.slug}`, cite: `VASTU ${r.slug}`, type: "vastu", title: r.name.en, text: `${r.tips.en.join(" ")} ${VASTU_SYN[r.slug] ?? ""}` });
const ch = read("chalisa.json");
for (const c of ch.chaupai) docs.push({ id: `HC ${c.n}`, cite: `HC ${c.n}`, type: "chalisa", title: "Hanuman Chalisa", text: c.en });

// Chanakya Niti: one document per verse (English meaning + Roman-letter Sanskrit).
try {
  for (const c of read("chanakya.json").chapters) {
    for (const v of c.verses) {
      const cite = `CHANAKYA ${c.n}.${v.n}`;
      docs.push({ id: cite, cite, type: "chanakya", title: `Chanakya Niti chapter ${c.n} niti kautilya`, text: `${v.en} ${v.latn.replace(/\n/g, " ")}` });
    }
  }
} catch (e) { console.warn("search index: chanakya.json missing", e.message); }

const ms = new MiniSearch(SEARCH_OPTIONS);
ms.addAll(docs);
fs.writeFileSync(path.join(DATA, "search-index.json"), JSON.stringify(ms));
console.log(`search index: ${docs.length} documents, ${(fs.statSync(path.join(DATA, "search-index.json")).size / 1e6).toFixed(1)} MB`);

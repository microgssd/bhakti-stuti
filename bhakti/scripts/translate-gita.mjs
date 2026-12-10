// Drafts Hindi and Bangla meanings for every Gita verse with Claude, straight from the Sanskrit.
// Usage: ANTHROPIC_API_KEY=... node scripts/translate-gita.mjs [chapter]
// Safe to re-run: verses that already have hi/bn are skipped. Every draft is marked origin "generated"
// so the site shows a "needs review" badge until a reviewer edits it and sets origin to "human".
import fs from "node:fs";
import path from "node:path";
import Anthropic from "@anthropic-ai/sdk";

const model = process.env.SHREE_AI_MODEL || "claude-sonnet-5-5";
const client = new Anthropic();
const only = process.argv[2] ? Number(process.argv[2]) : null;
const dir = path.join(process.cwd(), "data", "gita");

const SYSTEM = `You translate verses of the Bhagavad Gita for a devotional website.
For each verse, write a faithful, simple meaning in Hindi (Devanagari) and in Bengali (Bengali script), translated from the Sanskrit itself.
Use the English line only as a hint: it is a machine draft and may contain mistakes; when it disagrees with the Sanskrit, follow the Sanskrit.
Do not add commentary or words that are not in the verse. Keep speaker tags (e.g. "श्रीभगवान बोले:" / "শ্রীভগবান বললেন:") when the verse has one.
Reply with JSON only: [{"ref":"2.47","hi":"...","bn":"..."}]`;

for (let c = 1; c <= 18; c++) {
  if (only && c !== only) continue;
  const file = path.join(dir, `ch-${String(c).padStart(2, "0")}.json`);
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  const todo = data.verses.filter((v) => !v.hi || !v.bn);
  for (let i = 0; i < todo.length; i += 8) {
    const batch = todo.slice(i, i + 8);
    const prompt = batch.map((v) => `${v.ref}\n${v.devanagari}\nEnglish hint: ${v.en}`).join("\n\n");
    const r = await client.messages.create({ model, max_tokens: 4000, system: SYSTEM, messages: [{ role: "user", content: prompt }] });
    const txt = r.content.map((b) => (b.type === "text" ? b.text : "")).join("");
    let out;
    try { out = JSON.parse(txt.slice(txt.indexOf("["), txt.lastIndexOf("]") + 1)); } catch { console.error("bad JSON for", batch[0].ref); continue; }
    for (const o of out) {
      const v = data.verses.find((x) => x.ref === o.ref);
      if (!v) continue;
      if (o.hi) { v.hi = o.hi; v.origin.hi = "generated"; }
      if (o.bn) { v.bn = o.bn; v.origin.bn = "generated"; }
    }
    fs.writeFileSync(file, JSON.stringify(data));
    console.log(`chapter ${c}: ${Math.min(i + 8, todo.length)}/${todo.length}`);
  }
}

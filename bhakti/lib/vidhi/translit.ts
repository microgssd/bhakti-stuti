/** Mantras are stored once in Devanagari and shown in the reader's script: Bengali for bn, Roman (IAST) for en. */

/** Devanagari → Bengali script (the blocks are parallel, with a few letters that differ). */
export function toBengali(s: string) {
  let out = "";
  const chars = [...s];
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const c = ch.codePointAt(0)!;
    const prev = chars[i - 1];
    if (ch === "ॐ") out += "ওঁ";
    // য after a vowel or vowel sign is written য় in Bengali; after a virama (conjunct) or at a word start it stays য.
    else if (ch === "य") out += !prev || /\s/.test(prev) || prev === "्" ? "য" : "য়";
    else if (ch === "व" || ch === "ब") out += "ব";
    else if (ch === "।" || ch === "॥") out += ch;
    else if (c >= 0x0900 && c <= 0x097f) out += String.fromCodePoint(c + 0x80);
    else out += ch;
  }
  return out;
}

const V: Record<string, string> = { "अ": "a", "आ": "ā", "इ": "i", "ई": "ī", "उ": "u", "ऊ": "ū", "ऋ": "ṛ", "ए": "e", "ऐ": "ai", "ओ": "o", "औ": "au" };
const M: Record<string, string> = { "ा": "ā", "ि": "i", "ी": "ī", "ु": "u", "ू": "ū", "ृ": "ṛ", "े": "e", "ै": "ai", "ो": "o", "ौ": "au" };
const C: Record<string, string> = {
  "क": "k", "ख": "kh", "ग": "g", "घ": "gh", "ङ": "ṅ", "च": "c", "छ": "ch", "ज": "j", "झ": "jh", "ञ": "ñ",
  "ट": "ṭ", "ठ": "ṭh", "ड": "ḍ", "ढ": "ḍh", "ण": "ṇ", "त": "t", "थ": "th", "द": "d", "ध": "dh", "न": "n",
  "प": "p", "फ": "ph", "ब": "b", "भ": "bh", "म": "m", "य": "y", "र": "r", "ल": "l", "व": "v",
  "श": "ś", "ष": "ṣ", "स": "s", "ह": "h", "ळ": "ḷ",
};

/** Devanagari → IAST (enough for mantras: inherent a, matras, virama, anusvara, visarga, chandrabindu). */
export function toIAST(s: string) {
  let out = "";
  const chars = [...s];
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i], next = chars[i + 1];
    if (ch === "ॐ") { out += "oṃ"; continue; }
    if (C[ch]) {
      out += C[ch];
      if (next === "्") { i++; continue; }
      if (next && M[next]) { out += M[next]; i++; continue; }
      out += "a";
      continue;
    }
    if (V[ch]) { out += V[ch]; continue; }
    if (ch === "ं") { out += "ṃ"; continue; }
    if (ch === "ः") { out += "ḥ"; continue; }
    if (ch === "ँ") { out += "m̐"; continue; }
    if (ch === "ऽ") { out += "'"; continue; }
    if (ch === "।") { out += " |"; continue; }
    if (ch === "॥") { out += " ||"; continue; }
    out += ch;
  }
  return out;
}

/** A mantra in the reader's script, plus a Roman line for pronunciation where useful. */
export function mantraFor(dev: string, lang: "en" | "hi" | "bn") {
  const hasDev = /[\u0900-\u097F]/.test(dev);
  if (!hasDev) return { main: dev, roman: undefined, sub: undefined }; // a folk chant written in its own script
  const roman = toIAST(dev);
  if (lang === "en") return { main: roman, roman, sub: dev };
  return { main: lang === "bn" ? toBengali(dev) : dev, roman, sub: roman };
}

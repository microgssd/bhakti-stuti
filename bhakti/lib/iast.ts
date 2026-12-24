/** Devanagari → IAST (Roman letters with diacritics) for Sanskrit, letter for letter. Dandas become "|". */
const V: Record<string, string> = { "अ": "a", "आ": "ā", "इ": "i", "ई": "ī", "उ": "u", "ऊ": "ū", "ऋ": "ṛ", "ॠ": "ṝ", "ऌ": "ḷ", "ए": "e", "ऐ": "ai", "ओ": "o", "औ": "au" };
const M: Record<string, string> = { "ा": "ā", "ि": "i", "ी": "ī", "ु": "u", "ू": "ū", "ृ": "ṛ", "ॄ": "ṝ", "ॢ": "ḷ", "े": "e", "ै": "ai", "ो": "o", "ौ": "au" };
const C: Record<string, string> = {
  "क": "k", "ख": "kh", "ग": "g", "घ": "gh", "ङ": "ṅ", "च": "c", "छ": "ch", "ज": "j", "झ": "jh", "ञ": "ñ",
  "ट": "ṭ", "ठ": "ṭh", "ड": "ḍ", "ढ": "ḍh", "ण": "ṇ", "त": "t", "थ": "th", "द": "d", "ध": "dh", "न": "n",
  "प": "p", "फ": "ph", "ब": "b", "भ": "bh", "म": "m", "य": "y", "र": "r", "ल": "l", "ळ": "ḷ", "व": "v",
  "श": "ś", "ष": "ṣ", "स": "s", "ह": "h",
};
const O: Record<string, string> = { "ं": "ṃ", "ः": "ḥ", "ँ": "m̐", "ऽ": "'", "ॐ": "oṃ", "।": "|", "॥": "||" };

export function toIast(s: string): string {
  const ch = [...s.normalize("NFC")];
  let out = "";
  for (let i = 0; i < ch.length; i++) {
    const c = ch[i];
    if (C[c]) {
      out += C[c];
      const n = ch[i + 1];
      if (n === "़") i++;
      const nn = ch[i + 1];
      if (nn === "्") { i++; continue; }
      if (M[nn]) { out += M[nn]; i++; continue; }
      out += "a";
      continue;
    }
    if (V[c]) { out += V[c]; continue; }
    if (O[c] !== undefined) { out += O[c]; continue; }
    const code = c.codePointAt(0)!;
    if (code >= 0x0966 && code <= 0x096f) { out += String(code - 0x0966); continue; }
    if (c === "्" || c === "़") continue;
    out += c;
  }
  return out;
}

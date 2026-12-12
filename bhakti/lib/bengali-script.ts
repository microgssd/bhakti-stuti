/**
 * Devanagari → Bengali script, letter for letter, for reading Sanskrit (and Awadhi) in Bengali letters.
 * Sanskrit conventions: व → ব, य → য at a word start or in a conjunct and য় between vowels (सञ्जय → সঞ্জয়)
 * except before u/ū (युयुत्सवः → যুযুৎসবঃ), a dead त (त्) at a word end or before most consonants → ৎ,
 * ॐ → ওঁ, avagraha ऽ → ঽ. Everything outside the Devanagari block (spaces, dandas, digits) is kept.
 */
const KEEP_TA_HALANT = new Set(["त", "थ", "न", "म", "य", "र", "ल", "व"]);

export function toBengaliScript(s: string): string {
  const ch = [...s];
  let out = "";
  for (let i = 0; i < ch.length; i++) {
    const c = ch[i];
    if (c === "ॐ") { out += "ওঁ"; continue; }
    if (c === "व") { out += "ব"; continue; }
    if (c === "य") {
      const prev = ch[i - 1] ?? " ";
      const p = prev.codePointAt(0)!;
      const afterLetter = p >= 0x0900 && p <= 0x097f && prev !== "्" && prev !== "।" && prev !== "॥";
      const next = ch[i + 1] ?? "";
      out += afterLetter && next !== "ु" && next !== "ू" ? "য়" : "য";
      continue;
    }
    if (c === "़") continue; // nukta: ड़/ढ़ handled below
    if ((c === "ड" || c === "ढ") && ch[i + 1] === "़") { out += c === "ड" ? "ড়" : "ঢ়"; continue; }
    if (c === "त" && ch[i + 1] === "्" && !KEEP_TA_HALANT.has(ch[i + 2] ?? "")) { out += "ৎ"; i++; continue; }
    if (c === "।" || c === "॥") { out += c; continue; }
    const code = c.codePointAt(0)!;
    out += code >= 0x0900 && code <= 0x097f ? String.fromCodePoint(code + 0x80) : c;
  }
  return out;
}

/**
 * Long verse translations (Griffith's couplets, Krittibas's payar) set as flowing
 * paragraphs that fill the page, with a small mark where each original line ends.
 */
export default function VerseFlow({ text, lang, per = 8 }: { text: string; lang: string; per?: number }) {
  const stanzas: string[][] = [];
  let cur: string[] = [];
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) { if (cur.length) stanzas.push(cur), (cur = []); continue; }
    cur.push(line);
    if (cur.length >= per) stanzas.push(cur), (cur = []);
  }
  if (cur.length) stanzas.push(cur);
  return (
    <article className="reading verse-flow" lang={lang}>
      {stanzas.map((s, i) => (
        <p key={i}>
          {s.map((l, j) => <span key={j} className="vl">{l}</span>)}
        </p>
      ))}
    </article>
  );
}

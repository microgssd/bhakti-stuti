/** Krittibasi Ramayan verse: payar/tripadi lines grouped into couplets that end with ॥. */
export default function KrittibasText({ text }: { text: string }) {
  const groups: string[][] = [];
  let cur: string[] = [];
  for (const line of text.split("\n")) {
    if (!line.trim()) continue;
    cur.push(line);
    if (/॥\s*$/.test(line) || cur.length >= 4) { groups.push(cur); cur = []; }
  }
  if (cur.length) groups.push(cur);
  return (
    <div className="kb-verse" lang="bn">
      {groups.map((g, i) => (
        <p key={i}>{g.map((l, j) => <span key={j}>{l}</span>)}</p>
      ))}
    </div>
  );
}

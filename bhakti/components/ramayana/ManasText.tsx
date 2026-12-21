import type { ManasBlock } from "@/lib/content";
import { ramT } from "@/lib/i18n-ramayana";
import type { Lang } from "@/lib/i18n";

/** One Ramcharitmanas section: chaupais as couplet rows, doha/soratha and chhand set apart. */
export default function ManasText({ blocks, lang }: { blocks: ManasBlock[]; lang: Lang }) {
  const r = ramT(lang);
  return (
    <div className="manas" lang="hi">
      {blocks.map((b, i) => (
        <section key={i} className={`manas-block ${b.type}`}>
          <span className="label">{r.blocks[b.type]}</span>
          {b.type === "chaupai" ? (
            <div className="chaupais">
              {b.lines.map((l, j) => {
                const [a, c] = l.split(/।\s*/, 2);
                return (
                  <p key={j}>
                    <span>{c !== undefined ? `${a}।` : l}</span>
                    {c !== undefined && <span>{c}</span>}
                  </p>
                );
              })}
            </div>
          ) : (
            <div className="verse-lines">{b.lines.map((l, j) => <p key={j}>{l}</p>)}</div>
          )}
        </section>
      ))}
    </div>
  );
}

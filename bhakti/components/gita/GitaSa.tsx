import { toBengaliScript } from "@/lib/bengali-script";
import { toIast } from "@/lib/iast";

export type SaText = { deva: string; beng: string; latn: string };

/** Sanskrit text from Devanagari, in all three scripts (Bengali from the checked edition when given). */
export function saText(deva: string, beng?: string, latn?: string): SaText {
  return { deva, beng: beng ?? toBengaliScript(deva), latn: latn ?? toIast(deva) };
}

/**
 * Sanskrit in all three scripts. The page shows one: the reader's choice (html[data-gs]) or, before any choice,
 * the page language's own script (hi → Devanagari, bn → Bengali, en → Roman). No JavaScript needed to read it.
 */
export default function GitaSa({ text, className = "", as: Tag = "p" }: { text: SaText; className?: string; as?: "p" | "span" | "div" }) {
  return (
    <Tag className={`gs ${className}`}>
      <span className="gs-deva" lang="sa">{text.deva}</span>
      <span className="gs-beng" lang="sa-Beng">{text.beng}</span>
      <span className="gs-latn" lang="sa-Latn">{text.latn}</span>
    </Tag>
  );
}

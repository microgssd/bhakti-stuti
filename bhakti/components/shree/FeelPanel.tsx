"use client";
import Link from "next/link";
import { useState, type RefObject } from "react";
import type { Lang } from "@/lib/i18n";
import type { Feeling, FeelingId, FeelT } from "@/lib/feelings";

export const ICON: Record<FeelingId, string> = {
  happy: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5",
  peaceful: "M12 19c-4 0-7-2-9-6 3-1 5 0 6 1-1-4 1-7 3-9 2 2 4 5 3 9 1-1 3-2 6-1-2 4-5 6-9 6z",
  grateful: "M12 20C5 15 3 12 3 8.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 9 1.5C21 12 19 15 12 20z",
  hopeful: "M3 18h18M6 18a6 6 0 0 1 12 0M12 4v4M4.5 9.5l2 2M19.5 9.5l-2 2",
  worried: "M7 17a4 4 0 0 1 0-8 5.5 5.5 0 0 1 10.5 1A3.5 3.5 0 0 1 17 17zM9 20.5h.01M13 20.5h.01",
  angry: "M12 3c3 4 6 6.5 6 11a6 6 0 0 1-12 0c0-2 1-3.5 2-4.5.5 1.5 1.5 2 2 2C10 8 10.5 5.5 12 3z",
  sad: "M12 4c3.5 4.5 5.5 7 5.5 10a5.5 5.5 0 0 1-11 0c0-3 2-5.5 5.5-10z",
  lonely: "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM5 21c0-4 3-7 7-7s7 3 7 7",
  restless: "M3 9c3-4 6 4 9 0s6 4 9 0M3 15c3-4 6 4 9 0s6 4 9 0",
};
export const Svg = ({ d, size = 28, w = 1.7 }: { d: string; size?: number; w?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
const ARROW = "M5 12h14M13 6l6 6-6 6";
/** Days since 1970 in India: the first card, the small task and the story change every day. */
export const today = () => Math.floor((Date.now() + 19800000) / 86400000);

type Props = { lang: Lang; f: Feeling; tx: FeelT; day: number; top: RefObject<HTMLHeadingElement | null>; onChange: () => void; onAsk: () => void; full?: boolean };

/** One feeling opened: cards from the Gita and Chanakya, then a small task and a story (home), or Shree AI's suggestions and three stories (`full`). */
export function FeelPanel({ lang, f, tx, day, top, onChange, onAsk, full }: Props) {
  const [who, setWho] = useState<"krishna" | "chanakya">("krishna");
  const [n, setN] = useState(0); // cards turned since the feeling was chosen
  const [note, setNote] = useState("");
  const deck = f[who];
  const card = deck[(day + n) % deck.length];
  const tales = Array.from({ length: Math.min(full ? 3 : 1, f.stories.length) }, (_, i) => f.stories[(day + i) % f.stories.length]);
  const source = who === "krishna" ? tx.gita : tx.niti;
  async function share() {
    const url = `${location.origin}/${lang}`;
    const text = `${card.text}\n${source} ${card.ref}\n\nBhakti-Stuti`;
    try {
      if (navigator.share) return await navigator.share({ text, url });
      await navigator.clipboard.writeText(`${text}\n${url}`);
      setNote(tx.copied); setTimeout(() => setNote(""), 2000);
    } catch { /* closed the share sheet */ }
  }
  const story = (s: Feeling["stories"][number], small: string) => (
    <Link key={s.slug} href={`/${lang}/katha/${s.slug}`}><span><small>{small}</small><b>{s.title}</b></span><Svg d={ARROW} size={20} w={2} /></Link>
  );

  return (
    <>
      <div className="ft-hd"><h2 ref={top} tabIndex={-1}>{f.title}</h2><button type="button" className="ft-lk" onClick={onChange}>{tx.change}</button></div>
      <div className="ft-who" role="group" aria-label={tx.who}>
        {(["krishna", "chanakya"] as const).map((k) => <button type="button" key={k} aria-pressed={who === k} onClick={() => { setWho(k); setN(0); }}>{tx[k]}</button>)}
      </div>
      <div className="ft-deck" data-who={who}>
        <i aria-hidden="true" /><i aria-hidden="true" />
        <div className="ft-card" key={`${f.id}${who}${n}`} aria-live="polite">
          <p>{card.text}</p>
          <div>
            <Link href={card.href}>{source} {card.ref}</Link>
            <span>
              <button type="button" className="ft-sh" onClick={share} aria-label={tx.share}><Svg d="M12 15V3M8 7l4-4 4 4M5 12v8h14v-8" size={22} w={2} /></button>
              <button type="button" className="ft-nx" onClick={() => setN(n + 1)}>{tx.next}</button>
            </span>
          </div>
        </div>
        <span className="ft-note" role="status">{note}</span>
      </div>
      {full ? (
        <>
          <h3 className="ft-h3">{tx.help}</h3>
          <ul className="ft-help">{f.help.map((x) => <li key={x}>{x}</li>)}</ul>
          {tales.length > 0 && <h3 className="ft-h3">{tx.stories}</h3>}
          <div className="ft-rows">{tales.map((s) => story(s, `${s.minutes} ${tx.min}`))}</div>
        </>
      ) : (
        <div className="ft-rows">
          <div><small>{tx.todo}</small><b>{f.todo[day % f.todo.length]}</b></div>
          {tales.map((s) => story(s, `${tx.story}, ${s.minutes} ${tx.min}`))}
        </div>
      )}
      <button type="button" className="ft-ai" onClick={onAsk}>{tx.more}</button>
      {f.care && <p className="ft-care">{tx.care}</p>}
    </>
  );
}

export function FeelGrid({ list, onPick }: { list: Feeling[]; onPick: (i: number) => void }) {
  return <div className="ft-grid">{list.map((x, i) => <button type="button" key={x.id} onClick={() => onPick(i)}><Svg d={ICON[x.id]} /><span>{x.name}</span></button>)}</div>;
}

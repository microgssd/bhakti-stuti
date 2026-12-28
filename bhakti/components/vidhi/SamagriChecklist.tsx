"use client";
import { useEffect, useState } from "react";
import HinduIcon from "@/components/icons/HinduIcon";

type Item = { id: string; name: string; icon: string };
type T = { share: string; reset: string; have: string };

/** Members: tick items as they are gathered (kept in this browser), and share the list on WhatsApp. */
export default function SamagriChecklist({ slug, title, items, t, url }: { slug: string; title: string; items: Item[]; t: T; url: string }) {
  const key = `bs:samagri:${slug}`;
  const [done, setDone] = useState<string[]>([]);
  useEffect(() => {
    try { const v = JSON.parse(localStorage.getItem(key) || "[]"); if (Array.isArray(v)) setDone(v.filter((x) => typeof x === "string")); } catch { /* storage may be unavailable */ }
  }, [key]);
  const save = (next: string[]) => { setDone(next); try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* ignore */ } };
  const toggle = (id: string) => save(done.includes(id) ? done.filter((x) => x !== id) : [...done, id]);
  const text = `🪔 ${title}\n\n${items.map((i) => `${done.includes(i.id) ? "✅" : "⬜"} ${i.name}`).join("\n")}\n\n${url}`;
  return (
    <div className="checklist">
      <p className="check-count">{done.length} / {items.length} {t.have}</p>
      <ul>
        {items.map((i) => (
          <li key={i.id}>
            <label className={done.includes(i.id) ? "on" : ""}>
              <input type="checkbox" checked={done.includes(i.id)} onChange={() => toggle(i.id)} />
              <HinduIcon name={i.icon} size={26} />
              <span>{i.name}</span>
            </label>
          </li>
        ))}
      </ul>
      <div className="row-btns">
        <a className="btn solid" href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer">{t.share}</a>
        <button className="btn" type="button" onClick={() => save([])}>{t.reset}</button>
      </div>
    </div>
  );
}

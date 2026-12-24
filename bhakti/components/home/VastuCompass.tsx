"use client";
import { type ReactNode, useId, useState } from "react";

export type VastuDir = { code: string; label: string; sa: string; name: string; element: string; room: string; text: string };

const ORDER = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
const R1 = 92, R2 = 176, C = 200;
const pt = (r: number, deg: number) => [C + r * Math.sin((deg * Math.PI) / 180), C - r * Math.cos((deg * Math.PI) / 180)].map((n) => Math.round(n * 100) / 100);

/** A brass Vastu compass: tap a direction (or the centre) to read what belongs there. */
export default function VastuCompass({ dirs, pick, centreLabel, head, foot }: { dirs: VastuDir[]; pick: string; centreLabel: string; head?: ReactNode; foot?: ReactNode }) {
  const [k, setK] = useState(pick);
  const id = useId().replace(/:/g, "");
  const by = Object.fromEntries(dirs.map((d) => [d.code, d]));
  const cur = by[k] ?? dirs[0];
  return (
    <div className="va2-grid">
      <div className="va2-dial">
        <svg viewBox="0 0 400 400" className="va2-svg" role="group" aria-label={cur.name}>
          <defs>
            <radialGradient id={`p${id}`} cx=".5" cy=".45"><stop offset="0" stopColor="#fffaf0" /><stop offset=".7" stopColor="#f6e6c4" /><stop offset="1" stopColor="#e5c98c" /></radialGradient>
            <linearGradient id={`r${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f7dc8c" /><stop offset=".5" stopColor="#c48a2c" /><stop offset="1" stopColor="#7a4e12" /></linearGradient>
            <linearGradient id={`s${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8e2a1e" /><stop offset="1" stopColor="#4a120c" /></linearGradient>
            <radialGradient id={`h${id}`}><stop offset="0" stopColor="#fff1bf" /><stop offset="1" stopColor="#c48a2c" /></radialGradient>
          </defs>
          <circle cx={C} cy={C} r="196" fill={`url(#r${id})`} />
          <circle cx={C} cy={C} r="186" fill={`url(#p${id})`} />
          <circle cx={C} cy={C} r="180" fill="none" stroke="#c48a2c" strokeWidth="1" strokeDasharray="0.1 7" strokeLinecap="round" />
          {ORDER.map((code, i) => {
            const d = by[code];
            if (!d) return null;
            const [x0, y0] = pt(R2, i * 45 - 22.5), [x1, y1] = pt(R2, i * 45 + 22.5), [x2, y2] = pt(R1, i * 45 + 22.5), [x3, y3] = pt(R1, i * 45 - 22.5), [tx, ty] = pt(140, i * 45);
            const on = k === code;
            return (
              <g key={code} className={`va2-seg${on ? " on" : ""}`} onClick={() => setK(code)} role="button" tabIndex={0} aria-pressed={on} aria-label={d.name}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setK(code); } }}>
                <path d={`M${x0} ${y0}A${R2} ${R2} 0 0 1 ${x1} ${y1}L${x2} ${y2}A${R1} ${R1} 0 0 0 ${x3} ${y3}Z`} fill={on ? `url(#s${id})` : "transparent"} />
                <text x={tx} y={ty + 5} textAnchor="middle">{d.label}</text>
              </g>
            );
          })}
          <g stroke="#c48a2c" strokeWidth=".8" opacity=".6">
            {ORDER.map((_, i) => { const [a, b] = pt(R1, i * 45 + 22.5), [c, e] = pt(R2, i * 45 + 22.5); return <line key={i} x1={a} y1={b} x2={c} y2={e} />; })}
          </g>
          <circle cx={C} cy={C} r={R1} fill="none" stroke="#c48a2c" strokeWidth="1" />
          <polygon points="200,128 212,200 200,272 188,200" fill="#7a1d16" /><polygon points="200,128 212,200 200,200" fill="#c4211a" />
          <polygon points="128,200 200,188 272,200 200,212" fill="#b8862f" /><polygon points="128,200 200,188 200,200" fill="#e9c46a" />
          {by.C && (
            <g className={`va2-hub${k === "C" ? " on" : ""}`} onClick={() => setK("C")} role="button" tabIndex={0} aria-pressed={k === "C"} aria-label={by.C.name}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setK("C"); } }}>
              <circle cx={C} cy={C} r="30" fill={`url(#h${id})`} stroke="#7a4e12" strokeWidth="1.5" />
              <text x={C} y={C + 7} textAnchor="middle">ॐ</text>
            </g>
          )}
        </svg>
      </div>
      <div className="va2-side">
        {head}
        <div className="va2-card" aria-live="polite">
          <p className="va2-sa" lang="sa">{cur.sa}</p>
          <h3>{cur.name}</h3>
          <div className="va2-pills"><span className="va2-pill">{cur.element}</span><span className="va2-pill">{cur.room}</span></div>
          <p className="va2-text">{cur.text}</p>
        </div>
        <div className="va2-dirs">
          {[...ORDER, "C"].filter((c) => by[c]).map((c) => (
            <button key={c} type="button" className={c === k ? "on" : ""} aria-pressed={c === k} onClick={() => setK(c)}>{c === "C" ? centreLabel : by[c].label}</button>
          ))}
        </div>
        {foot}
      </div>
    </div>
  );
}

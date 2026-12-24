import { useId } from "react";

/* Hand-drawn devotional icons for the seva page. Line icons use currentColor; accents use --sv-acc. */
type P = { className?: string };
const base = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

/** Big lit diya for the hero: clay lamp, living flame, soft glow. */
export function DiyaHero({ className }: P) {
  return (
    <svg viewBox="0 0 200 170" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="sv-glow" cx="50%" cy="38%" r="50%">
          <stop offset="0" stopColor="#ffd98a" stopOpacity=".55" /><stop offset=".45" stopColor="#f0a030" stopOpacity=".18" /><stop offset="1" stopColor="#f0a030" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sv-flame" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#d8431b" /><stop offset=".45" stopColor="#f6a623" /><stop offset="1" stopColor="#fff3c4" />
        </linearGradient>
        <linearGradient id="sv-clay" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e9c46a" /><stop offset="1" stopColor="#9a5b1e" />
        </linearGradient>
      </defs>
      <circle className="sv-glow" cx="100" cy="62" r="72" fill="url(#sv-glow)" />
      <g className="sv-flame">
        <path d="M100 18c-10 16-16 26-16 38a16 16 0 0 0 32 0c0-12-6-22-16-38z" fill="url(#sv-flame)" />
        <path d="M100 40c-4 7-7 11-7 16a7 7 0 0 0 14 0c0-5-3-9-7-16z" fill="#fff8de" />
      </g>
      <path d="M100 72v6" stroke="#4a2a12" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M30 86c6 30 36 46 70 46s64-16 70-46c-16 6-40 9-70 9s-54-3-70-9z" fill="url(#sv-clay)" />
      <path d="M30 86c16 6 40 9 70 9s54-3 70-9" fill="none" stroke="#fff3c4" strokeOpacity=".7" strokeWidth="2" />
      <path d="M170 86c6-2 12-6 16-12-2 10-8 16-16 20" fill="url(#sv-clay)" />
      <g fill="#7a2a14" opacity=".55">
        <circle cx="62" cy="108" r="2.5" /><circle cx="82" cy="114" r="2.5" /><circle cx="100" cy="116" r="2.5" /><circle cx="118" cy="114" r="2.5" /><circle cx="138" cy="108" r="2.5" />
      </g>
      <ellipse cx="100" cy="146" rx="58" ry="6" fill="#000" opacity=".18" />
    </svg>
  );
}

/** Lotus with eight petals: used as a divider and behind the heading. */
export function Lotus({ className }: P) {
  return (
    <svg viewBox="0 0 64 40" className={className} aria-hidden="true" {...base}>
      <path d="M32 36c-3-8-3-18 0-28 3 10 3 20 0 28z" />
      <path d="M32 36c-6-5-10-14-9-23 6 5 9 14 9 23zM32 36c6-5 10-14 9-23-6 5-9 14-9 23z" />
      <path d="M32 36c-9-2-16-9-19-17 8 1 15 8 19 17zM32 36c9-2 16-9 19-17-8 1-15 8-19 17z" />
      <path d="M32 36c-11 1-20-3-26-9 9-2 19 2 26 9zM32 36c11 1 20-3 26-9-9-2-19 2-26 9z" />
      <path d="M14 37h36" />
    </svg>
  );
}

/** Folded hands (namaste) with a small light above. */
export function Namaste({ className }: P) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" {...base}>
      <path d="M32 58V30c0-6-1-12-4-18-1-2-4-2-5 0-2 5-2 11-1 17l-6 10c-2 4-2 8 0 11l5 8" />
      <path d="M32 58V30c0-6 1-12 4-18 1-2 4-2 5 0 2 5 2 11 1 17l6 10c2 4 2 8 0 11l-5 8" />
      <path d="M24 22c2 1 5 1 8 0M40 22c-2 1-5 1-8 0" opacity=".5" />
      <path d="M32 4v3M24 7l1.5 2.5M40 7l-1.5 2.5" className="sv-acc-stroke" />
    </svg>
  );
}

/** Open book with a flame: knowledge kept free. */
export function BookFlame({ className }: P) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" {...base}>
      <path d="M8 46c8-3 16-3 24 2 8-5 16-5 24-2V20c-8-3-16-3-24 2-8-5-16-5-24-2z" />
      <path d="M32 22v26" />
      <path d="M14 28c4-1 8-1 12 1M14 34c4-1 8-1 12 1M38 29c4-2 8-2 12-1M38 35c4-2 8-2 12-1" opacity=".55" />
      <path d="M32 4c-3 4-5 7-5 10a5 5 0 0 0 10 0c0-3-2-6-5-10z" className="sv-acc-fill" stroke="none" />
    </svg>
  );
}

/** Three scripts on a lotus leaf: अ অ A. */
export function Scripts({ className }: P) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path d="M6 44c10 12 42 12 52 0-6-2-10-6-12-12-4 8-10 10-14 10s-10-2-14-10c-2 6-6 10-12 12z" {...base} />
      <text x="12" y="30" fontSize="17" fill="currentColor" fontFamily="Martel, serif" fontWeight="700">अ</text>
      <text x="26" y="24" fontSize="15" fill="currentColor" fontFamily="'Noto Serif Bengali', serif" fontWeight="600" className="sv-acc-fill">অ</text>
      <text x="42" y="30" fontSize="17" fill="currentColor" fontFamily="'Cormorant SC', Georgia, serif" fontWeight="700">A</text>
    </svg>
  );
}

/** Conch (shankh) with a spark: Shree AI. */
export function Shankh({ className }: P) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" {...base}>
      <path d="M14 44c-4-10 2-24 14-30 10-5 20-2 24 4 4 7-2 13-8 13-5 0-7-4-5-7" />
      <path d="M14 44c6 6 16 8 24 4 6-3 8-9 6-14" />
      <path d="M14 44l-6 8 10-3" />
      <path d="M26 24c-3 4-4 10-2 16M33 22c-2 5-2 11 0 17" opacity=".5" />
      <path d="M50 6l1.6 4.4L56 12l-4.4 1.6L50 18l-1.6-4.4L44 12l4.4-1.6z" className="sv-acc-fill" stroke="none" />
    </svg>
  );
}

/** Home with a marigold toran and a diya at the door. */
export function HomeToran({ className }: P) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" {...base}>
      <path d="M8 30 32 10l24 20" />
      <path d="M13 26v28h38V26" />
      <path d="M26 54V40h12v14" />
      <path d="M16 30c5 4 11 4 16 0 5 4 11 4 16 0" opacity=".6" />
      <g className="sv-acc-fill" stroke="none"><circle cx="18" cy="33" r="1.8" /><circle cx="25" cy="34.5" r="1.8" /><circle cx="32" cy="33" r="1.8" /><circle cx="39" cy="34.5" r="1.8" /><circle cx="46" cy="33" r="1.8" /></g>
      <path d="M44 50h6c0 2-1.5 3-3 3s-3-1-3-3zM47 48c-.8-1-.8-2 0-3 .8 1 .8 2 0 3z" className="sv-acc-stroke" />
    </svg>
  );
}

/** Closed lotus bud: offered quietly, without a name (gupt daan). */
export function LotusBud({ className }: P) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" {...base}>
      <path d="M32 46c-8-6-10-18-0-34 10 16 8 28 0 34z" />
      <path d="M32 46c-6-1-12-6-13-14 5 1 10 6 13 14zM32 46c6-1 12-6 13-14-5 1-10 6-13 14z" opacity=".7" />
      <path d="M32 46v12M26 58h12" />
    </svg>
  );
}

/** A leaf (patram) carrying a message: from Gita 9.26. */
export function LeafMessage({ className }: P) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" {...base}>
      <path d="M10 54C10 28 28 10 54 10c0 26-18 44-44 44z" />
      <path d="M10 54 40 24" />
      <path d="M22 34h10M28 40h10M20 28h6" opacity=".55" />
    </svg>
  );
}

/** Shield with Om: secure payment. */
export function OmShield({ className }: P) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path d="M32 6 52 13v15c0 14-9 24-20 30C21 52 12 42 12 28V13z" {...base} />
      <text x="32" y="40" textAnchor="middle" fontSize="20" fill="currentColor" fontFamily="Martel, serif" fontWeight="700">ॐ</text>
    </svg>
  );
}

/** Small diya for buttons. */
export function DiyaSmall({ className }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M12 3c-2 3-3 4.5-3 6.5a3 3 0 0 0 6 0C15 7.5 14 6 12 3z" fill="#f6a623" />
      <path d="M3 13c1 4 4.5 6.5 9 6.5s8-2.5 9-6.5c-3 1-6 1.5-9 1.5S6 14 3 13z" fill="currentColor" />
    </svg>
  );
}

/** Marigold flower used for the falling-petals blessing. */
export function Marigold({ className }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      {Array.from({ length: 10 }, (_, i) => (
        <ellipse key={i} cx="12" cy="6" rx="3" ry="5" fill={i % 2 ? "#f0a030" : "#f6b93b"} transform={`rotate(${i * 36} 12 12)`} />
      ))}
      <circle cx="12" cy="12" r="3.2" fill="#d8731b" />
    </svg>
  );
}

/** Corner ornament for the mission paper. */
export function Corner({ className }: P) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" {...base}>
      <path d="M4 44V12a8 8 0 0 1 8-8h32" />
      <path d="M10 44V18a8 8 0 0 1 8-8h26" opacity=".5" />
      <path d="M4 4c6 0 10 4 10 10-6 0-10-4-10-10z" className="sv-acc-stroke" />
    </svg>
  );
}

/** Golden lotus medallion on maroon with a beaded gold rim: the seva form's heading mark. */
export function LotusMedallion({ className }: P) {
  const id = useId().replace(/:/g, "");
  const gold = `lg${id}`, maroon = `lm${id}`, glow = `lw${id}`;
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gold} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f7dc8c" /><stop offset=".55" stopColor="#d9a441" /><stop offset="1" stopColor="#9c6a1e" /></linearGradient>
        <linearGradient id={maroon} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8e2a1e" /><stop offset="1" stopColor="#4a120c" /></linearGradient>
        <radialGradient id={glow}><stop offset="0" stopColor="#fff2c4" /><stop offset="1" stopColor="#fff2c4" stopOpacity="0" /></radialGradient>
      </defs>
      <circle cx="60" cy="60" r="56" fill={`url(#${maroon})`} />
      <circle cx="60" cy="60" r="52" fill="none" stroke={`url(#${gold})`} strokeWidth="2" />
      <circle cx="60" cy="60" r="47" fill="none" stroke="#e9c46a" strokeWidth="1.2" strokeDasharray="0.1 5.2" strokeLinecap="round" />
      <circle cx="60" cy="58" r="34" fill={`url(#${glow})`} opacity=".35" />
      <g fill={`url(#${gold})`} stroke="#7a4e12" strokeWidth=".6">
        <path d="M60 84c-20-6-34-18-38-32 14 0 28 10 38 32z" opacity=".75" />
        <path d="M60 84c20-6 34-18 38-32-14 0-28 10-38 32z" opacity=".75" />
        <path d="M60 84c-14-10-20-26-16-42 10 8 16 22 16 42z" />
        <path d="M60 84c14-10 20-26 16-42-10 8-16 22-16 42z" />
        <path d="M60 84c-9-14-9-32 0-50 9 18 9 36 0 50z" />
      </g>
      <path d="M60 40v38" stroke="#fff5d6" strokeWidth=".8" opacity=".7" />
      <path d="M36 90h48" stroke={`url(#${gold})`} strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="60" cy="27" r="2.6" fill="#e0342a" />
    </svg>
  );
}

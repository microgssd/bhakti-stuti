import { t, type Lang } from "@/lib/i18n";

export default function AppComingSoon({ lang }: { lang: Lang }) {
  const d = t(lang).app;
  return (
    <section className="app-band" aria-labelledby="app-title">
      <svg width="220" height="300" viewBox="0 0 220 300" role="img" aria-label="Bhakti-Stuti mobile app preview" style={{ flex: "0 0 auto", maxWidth: "100%" }}>
        <rect x="30" y="6" width="160" height="288" rx="26" fill="#0e0e0e" />
        <rect x="40" y="18" width="140" height="264" rx="18" fill="#f2f0ea" />
        <rect x="90" y="24" width="40" height="8" rx="4" fill="#0e0e0e" />
        <text x="54" y="58" fontFamily="Archivo, sans-serif" fontWeight="900" fontSize="11" fill="#0e0e0e">BHAKTI-STUTI</text>
        <text x="52" y="132" fontFamily="'Rozha One', serif" fontSize="64" fill="#c4211a">कर्म</text>
        <rect x="54" y="148" width="112" height="6" fill="#0e0e0e" />
        <rect x="54" y="160" width="92" height="6" fill="#0e0e0e" />
        <rect x="54" y="172" width="100" height="6" fill="#0e0e0e" />
        <rect x="50" y="194" width="120" height="30" fill="#0e0e0e" />
        <text x="58" y="213" fontFamily="'JetBrains Mono', monospace" fontSize="9" fill="#ff5a4f">&gt; ASK SHREE AI</text>
        <circle cx="66" cy="250" r="10" fill="none" stroke="#0e0e0e" strokeWidth="2" />
        <circle cx="96" cy="250" r="10" fill="#0e0e0e" />
        <rect x="118" y="240" width="48" height="20" fill="#c4211a" />
        <text x="124" y="254" fontFamily="'JetBrains Mono', monospace" fontSize="8" fill="#fff">EKADASHI</text>
        <circle cx="186" cy="40" r="22" fill="#c4211a" />
        <path d="M178 40l6 6 11-12" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div className="copy">
        <span className="soon">{d.badge}</span>
        <h2 id="app-title">{d.title}</h2>
        <p style={{ margin: 0, fontSize: 18, maxWidth: 560 }}>{d.sub}</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          <span className="store" aria-disabled="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="3" /><path d="M11 18h2" /></svg>{d.ios}
          </span>
          <span className="store" aria-disabled="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 7h6M9 11h6" /></svg>{d.android}
          </span>
        </div>
      </div>
    </section>
  );
}

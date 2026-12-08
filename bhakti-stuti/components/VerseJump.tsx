"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function VerseJump({ lang, label }: { lang: string; label: string }) {
  const router = useRouter();
  const [v, setV] = useState("");
  const [err, setErr] = useState(false);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const m = v.match(/(\d{1,2})\s*[.:\s]\s*(\d{1,2})/);
        if (!m) return setErr(true);
        router.push(`/${lang}/gita/${Number(m[1])}/${Number(m[2])}`);
      }}
      style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}
    >
      <label htmlFor="jump" className="mono">{label}</label>
      <input id="jump" value={v} onChange={(e) => { setV(e.target.value); setErr(false); }} inputMode="decimal" placeholder="2.47"
        aria-invalid={err} style={{ border: "2px solid #0e0e0e", padding: "10px 12px", width: 110, font: "inherit", background: "#fff", minHeight: 44 }} />
      <button className="btn" type="submit">→</button>
    </form>
  );
}

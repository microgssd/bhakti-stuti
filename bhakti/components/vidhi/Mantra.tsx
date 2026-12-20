import type { Lang } from "@/lib/i18n";
import { mantraFor } from "@/lib/vidhi/translit";

/** A mantra in the reader's script (Roman for English), with the other script beneath for pronunciation. */
export default function Mantra({ dev, lang, big }: { dev: string; lang: Lang; big?: boolean }) {
  const m = mantraFor(dev, lang);
  return (
    <div className={`mantra ${big ? "big" : ""}`}>
      <span className="m-main" lang={lang === "en" ? "sa-Latn" : lang === "bn" ? "bn" : "sa"}>{m.main}</span>
      {m.sub && <span className="m-sub" lang={lang === "en" ? "sa" : "sa-Latn"}>{m.sub}</span>}
    </div>
  );
}

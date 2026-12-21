import type { Lang } from "./i18n";
const LOC: Record<Lang, string> = { en: "en-IN", hi: "hi-IN", bn: "bn-IN" };
/** "Mon, 14 Dec" style label for a YYYY-MM-DD date, in the reader's language. */
export const dayLabel = (d: string, lang: Lang, year = false) =>
  new Date(d + "T12:00:00Z").toLocaleDateString(LOC[lang], { weekday: "short", day: "numeric", month: "short", ...(year ? { year: "numeric" } : {}), timeZone: "UTC" });

/**
 * The Vedic parts of the day, from the real sunrise and sunset of a place.
 *  - Daylight in five equal parts: pratah, sangava, madhyahna, aparahna, sayahna.
 *  - Night in fifteen muhurtas: pradosha (1–3), ratri (4–7), nishita (8), apararatri (9–13), brahma muhurta (14), usha (15).
 * The app (lib/core/data/kala.dart) uses the same formulas; keep the two in step.
 */
import type { Lang } from "./i18n";

export type KalaId = "pratah" | "sangava" | "madhyahna" | "aparahna" | "sayahna" | "pradosha" | "ratri" | "nishita" | "apararatri" | "brahma" | "usha";
export type Kala = { id: KalaId; from: number; to: number; rise: number; set: number };
type L3 = Record<Lang, string>;

export const KALA: Record<KalaId, { name: L3; note: L3; greet: "morning" | "noon" | "evening" | "night" }> = {
  brahma: { greet: "morning", name: { en: "Brahma muhurta", hi: "ब्रह्म मुहूर्त", bn: "ব্রাহ্ম মুহূর্ত" }, note: { en: "Best hour for japa and dhyana", hi: "जप और ध्यान का श्रेष्ठ समय", bn: "জপ ও ধ্যানের শ্রেষ্ঠ সময়" } },
  usha: { greet: "morning", name: { en: "Usha kala", hi: "उषा काल", bn: "ঊষাকাল" }, note: { en: "First light, morning sandhya", hi: "पहली किरण, प्रातः संध्या", bn: "প্রথম আলো, প্রাতঃসন্ধ্যা" } },
  pratah: { greet: "morning", name: { en: "Pratah kala", hi: "प्रातःकाल", bn: "প্রাতঃকাল" }, note: { en: "Surya arghya and morning puja", hi: "सूर्य अर्घ्य और प्रातः पूजा", bn: "সূর্য অর্ঘ্য ও প্রভাতী পূজা" } },
  sangava: { greet: "morning", name: { en: "Sangava kala", hi: "संगव काल", bn: "সঙ্গব কাল" }, note: { en: "Study and the day’s work", hi: "अध्ययन और दिन के काम", bn: "পাঠ ও দিনের কাজ" } },
  madhyahna: { greet: "noon", name: { en: "Madhyahna", hi: "मध्याह्न", bn: "মধ্যাহ্ন" }, note: { en: "Midday puja and bhog", hi: "मध्याह्न पूजा और भोग", bn: "মধ্যাহ্ন পূজা ও ভোগ" } },
  aparahna: { greet: "noon", name: { en: "Aparahna", hi: "अपराह्न", bn: "অপরাহ্ণ" }, note: { en: "Work, seva and duty", hi: "कर्म, सेवा और कर्तव्य", bn: "কর্ম, সেবা ও কর্তব্য" } },
  sayahna: { greet: "evening", name: { en: "Sayahna", hi: "सायाह्न", bn: "সায়াহ্ন" }, note: { en: "Prepare the evening lamp", hi: "संध्या दीप की तैयारी", bn: "সন্ধ্যা প্রদীপের প্রস্তুতি" } },
  pradosha: { greet: "evening", name: { en: "Pradosha kala", hi: "प्रदोष काल", bn: "প্রদোষ কাল" }, note: { en: "Lamp, aarti and Shiva puja", hi: "दीप, आरती और शिव पूजा", bn: "প্রদীপ, আরতি ও শিব পূজা" } },
  ratri: { greet: "night", name: { en: "Ratri", hi: "रात्रि", bn: "রাত্রি" }, note: { en: "Family, stories and rest", hi: "परिवार, कथा और विश्राम", bn: "পরিবার, গল্প ও বিশ্রাম" } },
  nishita: { greet: "night", name: { en: "Nishita kala", hi: "निशीथ काल", bn: "নিশীথ কাল" }, note: { en: "Deep night, the hour of Shiva", hi: "गहन रात्रि, शिव का समय", bn: "গভীর রাত, শিবের সময়" } },
  apararatri: { greet: "night", name: { en: "Apararatri", hi: "अपररात्रि", bn: "অপররাত্রি" }, note: { en: "Sleep before Brahma muhurta", hi: "ब्रह्म मुहूर्त से पहले विश्राम", bn: "ব্রাহ্ম মুহূর্তের আগে বিশ্রাম" } },
};
export const GREET = {
  morning: { en: "Shubh prabhat", hi: "शुभ प्रभात", bn: "সুপ্রভাত" },
  noon: { en: "Shubh dopahar", hi: "शुभ दोपहर", bn: "শুভ দুপুর" },
  evening: { en: "Shubh sandhya", hi: "शुभ संध्या", bn: "শুভ সন্ধ্যা" },
  night: { en: "Shubh ratri", hi: "शुभ रात्रि", bn: "শুভ রাত্রি" },
} as const;

const DAY = 864e5;
const RAD = Math.PI / 180;

/** Sunrise or sunset (upper limb, usual refraction) on the civil date y-m-d of a place; good to about a minute. */
export function sunAt(y: number, m: number, d: number, lat: number, lon: number, rise: boolean): number {
  const n = Math.round(Date.UTC(y, m - 1, d) / DAY + 2440588 - lon / 360 - 2451545 - 0.0009);
  let J = n + 0.0009 - lon / 360;
  const noon = J;
  let T = 0;
  // Three passes: the sun's position is taken at the event itself, not at noon.
  for (let i = 0; i < 3; i++) {
    const M = (357.5291 + 0.98560028 * J) % 360;
    const C = 1.9148 * Math.sin(M * RAD) + 0.02 * Math.sin(2 * M * RAD) + 0.0003 * Math.sin(3 * M * RAD);
    const L = (M + C + 282.9372 + 0.0000470935 * J) % 360;
    const transit = noon + 0.0053 * Math.sin(M * RAD) - 0.0069 * Math.sin(2 * L * RAD);
    const D = Math.asin(Math.sin(L * RAD) * Math.sin(23.4366 * RAD));
    const cosH = (Math.sin(-0.833 * RAD) - Math.sin(lat * RAD) * Math.sin(D)) / (Math.cos(lat * RAD) * Math.cos(D));
    const H = Math.acos(Math.max(-1, Math.min(1, cosH))) / RAD;
    T = transit + ((rise ? -1 : 1) * H) / 360;
    J = T;
  }
  return (T + 2451545 - 2440587.5) * DAY;
}

/** 33 consecutive parts: the sunrise-to-sunrise days of yesterday, today and tomorrow for the place's date y-m-d. */
export function kalas(y: number, m: number, d: number, lat: number, lon: number): Kala[] {
  const sun = (k: number, rise: boolean) => {
    const t = new Date(Date.UTC(y, m - 1, d + k));
    return sunAt(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate(), lat, lon, rise);
  };
  return [-1, 0, 1].flatMap((k) => {
    const rise = sun(k, true), set = sun(k, false), next = sun(k + 1, true);
    const p = (set - rise) / 5, q = (next - set) / 15;
    const at: [KalaId, number][] = [
      ["pratah", rise], ["sangava", rise + p], ["madhyahna", rise + 2 * p], ["aparahna", rise + 3 * p], ["sayahna", rise + 4 * p],
      ["pradosha", set], ["ratri", set + 3 * q], ["nishita", set + 7 * q], ["apararatri", set + 8 * q], ["brahma", set + 13 * q], ["usha", set + 14 * q],
    ];
    return at.map(([id, from], i) => ({ id, from, to: at[i + 1]?.[1] ?? next, rise, set }));
  });
}

/** Abhijit muhurta: the eighth of the day's fifteen muhurtas. */
export const abhijit = (k: Kala) => { const q = (k.set - k.rise) / 15; return [k.rise + 7 * q, k.rise + 8 * q] as const; };

/** Clock hour for the hero drawing, stretched so sunrise is 6.3 and sunset 17.4 all year round. */
export function sceneHour(k: Kala, at: number) {
  const R = 6.3, S = 17.4, day = k.set - k.rise, night = DAY - day;
  const h = at < k.rise ? R - ((k.rise - at) / night) * (24 - S + R) : at <= k.set ? R + ((at - k.rise) / day) * (S - R) : S + ((at - k.set) / night) * (24 - S + R);
  return (h + 24) % 24;
}

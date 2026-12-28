/**
 * The painting in the Home hero: a different one each India day.
 * ORDER is a shuffled 64-day round. Every painting comes once in each 8 days, none returns within 4 days, and the same
 * deity never shows two days running. The app (lib/features/home/darshan.dart) holds the same lists; keep them in step.
 */
import type { Lang } from "./i18n";

export type Darshan = { id: string; name: Record<Lang, string> };
export const DARSHAN: Darshan[] = [
  { id: "shiva-dhyana", name: { en: "Lord Shiva in meditation", hi: "ध्यानमग्न भगवान शिव", bn: "ধ্যানমগ্ন ভগবান শিব" } },
  { id: "krishna-bansuri", name: { en: "Shri Krishna playing the flute", hi: "बंसी बजाते श्री कृष्ण", bn: "বাঁশি হাতে শ্রীকৃষ্ণ" } },
  { id: "brahma", name: { en: "Lord Brahma on the lotus", hi: "कमल पर विराजमान ब्रह्मा जी", bn: "পদ্মাসনে ব্রহ্মা" } },
  { id: "durga", name: { en: "Maa Durga with her lion", hi: "सिंह के साथ माँ दुर्गा", bn: "সিংহসহ মা দুর্গা" } },
  { id: "kali", name: { en: "Maa Kali", hi: "माँ काली", bn: "মা কালী" } },
  { id: "indra", name: { en: "Indra Dev with Airavata", hi: "ऐरावत के साथ इन्द्र देव", bn: "ঐরাবতসহ ইন্দ্রদেব" } },
  { id: "krishna-varad", name: { en: "Shri Krishna giving his blessing", hi: "आशीर्वाद देते श्री कृष्ण", bn: "আশীর্বাদরত শ্রীকৃষ্ণ" } },
  { id: "shiva-varad", name: { en: "Lord Shiva giving his blessing", hi: "आशीर्वाद देते भगवान शिव", bn: "আশীর্বাদরত ভগবান শিব" } },
];
export const DARSHAN_ORDER = "4063152736401752013642753624750123601547310467251043672531420657";

/** dayNumber: days since 1 Jan 1970 in India (istDayNumber). */
export const darshanOfDay = (dayNumber: number) => DARSHAN[Number(DARSHAN_ORDER[dayNumber % DARSHAN_ORDER.length])];

import type { Lang } from "./i18n";

/** City names in Hindi and Bengali. */
export const CITY_NAMES: Record<string, [string, string]> = {
  kolkata: ["कोलकाता", "কলকাতা"], delhi: ["नई दिल्ली", "নয়াদিল্লি"], mumbai: ["मुंबई", "মুম্বই"], bengaluru: ["बेंगलुरु", "বেঙ্গালুরু"], chennai: ["चेन्नई", "চেন্নাই"], hyderabad: ["हैदराबाद", "হায়দরাবাদ"], varanasi: ["वाराणसी", "বারাণসী"],
  guwahati: ["गुवाहाटी", "গুয়াহাটি"], dhaka: ["ढाका", "ঢাকা"], kathmandu: ["काठमांडू", "কাঠমান্ডু"], london: ["लंदन", "লন্ডন"], toronto: ["टोरंटो", "টরন্টো"], calgary: ["कैलगरी", "ক্যালগেরি"], newyork: ["न्यूयॉर्क", "নিউ ইয়র্ক"],
};
export const cityName = (c: { id: string; name: string }, lang: Lang) => (lang === "en" ? c.name : CITY_NAMES[c.id]?.[lang === "hi" ? 0 : 1] ?? c.name);

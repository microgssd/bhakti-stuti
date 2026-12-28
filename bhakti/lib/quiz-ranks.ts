import type { Lang } from "./i18n";

/** Gyan Pariksha ladder: 9 ranks x 5 tests. Ranks 1-3 are free for signed-in users; 4-9 need membership. */
export const TESTS_PER_RANK = 5;
export const QUESTIONS_PER_TEST = 10;
export const PASS_MARK = 7; // of 10
export const FREE_RANKS = 3;
export const RETRY_MINUTES = 5;

export type Metal = "clay" | "copper" | "bronze" | "silver" | "gold";
export type Glyph = "diya" | "lotus" | "conch" | "bell" | "mala" | "book" | "trishul" | "sun" | "om";

export type Rank = {
  n: number;
  key: string;
  name: Record<Lang, string>;
  title: Record<Lang, string>;
  covers: Record<Lang, string>;
  metal: Metal;
  glyph: Glyph;
  /** 0 plain medal, 1 beaded ring, 2 lotus petals, 3 + ruby studs, 4 + rays and navaratna, 5 + crown. */
  tier: number;
};

export const RANKS: Rank[] = [
  { n: 1, key: "jijnasu", metal: "clay", glyph: "diya", tier: 0,
    name: { en: "Jijnasu", hi: "जिज्ञासु", bn: "জিজ্ঞাসু" },
    title: { en: "Seeker", hi: "जानने को उत्सुक", bn: "জানতে আগ্রহী" },
    covers: { en: "First steps: gods, epics and festivals", hi: "पहला कदम: देवता, महाकाव्य और पर्व", bn: "প্রথম পদক্ষেপ: দেবদেবী, মহাকাব্য ও উৎসব" } },
  { n: 2, key: "shraddhalu", metal: "copper", glyph: "lotus", tier: 0,
    name: { en: "Shraddhalu", hi: "श्रद्धालु", bn: "শ্রদ্ধালু" },
    title: { en: "The faithful", hi: "श्रद्धावान", bn: "শ্রদ্ধাবান" },
    covers: { en: "Avatars, heroes of the epics, vrats and festivals", hi: "अवतार, महाकाव्यों के पात्र, व्रत और पर्व", bn: "অবতার, মহাকাব্যের চরিত্র, ব্রত ও পার্বণ" } },
  { n: 3, key: "sadhak", metal: "bronze", glyph: "conch", tier: 1,
    name: { en: "Sadhak", hi: "साधक", bn: "সাধক" },
    title: { en: "Practitioner", hi: "साधना करने वाला", bn: "সাধনারত" },
    covers: { en: "The Gita, daily puja and the epics in depth", hi: "गीता, नित्य पूजा और महाकाव्यों की गहराई", bn: "গীতা, নিত্যপূজা ও মহাকাব্যের গভীরে" } },
  { n: 4, key: "upasak", metal: "silver", glyph: "bell", tier: 1,
    name: { en: "Upasak", hi: "उपासक", bn: "উপাসক" },
    title: { en: "Worshipper", hi: "आराधक", bn: "আরাধক" },
    covers: { en: "Temples, tirthas, samskaras and rituals", hi: "मंदिर, तीर्थ, संस्कार और विधियाँ", bn: "মন্দির, তীর্থ, সংস্কার ও আচার" } },
  { n: 5, key: "bhakta", metal: "silver", glyph: "mala", tier: 2,
    name: { en: "Bhakta", hi: "भक्त", bn: "ভক্ত" },
    title: { en: "Devotee", hi: "भगवद्भक्त", bn: "ভগবদ্ভক্ত" },
    covers: { en: "Saints, the bhakti movement and devotional texts", hi: "संत, भक्ति आंदोलन और भक्ति-ग्रंथ", bn: "সাধক-সন্ত, ভক্তি আন্দোলন ও ভক্তিগ্রন্থ" } },
  { n: 6, key: "gyani", metal: "gold", glyph: "book", tier: 2,
    name: { en: "Gyani", hi: "ज्ञानी", bn: "জ্ঞানী" },
    title: { en: "The wise", hi: "तत्त्वज्ञ", bn: "তত্ত্বজ্ঞ" },
    covers: { en: "Vedas, Upanishads and the six darshanas", hi: "वेद, उपनिषद् और षड्दर्शन", bn: "বেদ, উপনিষদ্ ও ষড়দর্শন" } },
  { n: 7, key: "yogi", metal: "gold", glyph: "trishul", tier: 3,
    name: { en: "Yogi", hi: "योगी", bn: "যোগী" },
    title: { en: "Yogi", hi: "योगसिद्ध", bn: "যোগসিদ্ধ" },
    covers: { en: "Yoga, the Gita verse by verse, the panchang", hi: "योग, गीता के सूक्ष्म प्रसंग, पंचांग", bn: "যোগ, গীতার সূক্ষ্ম প্রসঙ্গ, পঞ্জিকা" } },
  { n: 8, key: "rishi", metal: "gold", glyph: "sun", tier: 4,
    name: { en: "Rishi", hi: "ऋषि", bn: "ঋষি" },
    title: { en: "Seer", hi: "द्रष्टा", bn: "দ্রষ্টা" },
    covers: { en: "Temple history, ancient scholars and the Puranas", hi: "मंदिरों का इतिहास, प्राचीन विद्वान और पुराण", bn: "মন্দিরের ইতিহাস, প্রাচীন পণ্ডিত ও পুরাণ" } },
  { n: 9, key: "brahmarshi", metal: "gold", glyph: "om", tier: 5,
    name: { en: "Brahmarshi", hi: "ब्रह्मर्षि", bn: "ব্রহ্মর্ষি" },
    title: { en: "The highest seer", hi: "सर्वोच्च ऋषि", bn: "সর্বোচ্চ ঋষি" },
    covers: { en: "Mastery: Vedic, classical and Puranic depth", hi: "पूर्णता: वैदिक, शास्त्रीय और पौराणिक गहराई", bn: "পূর্ণতা: বৈদিক, ধ্রুপদী ও পৌরাণিক গভীরতা" } },
];

export const rankOf = (n: number) => RANKS[Math.min(Math.max(n, 1), 9) - 1];
export const isFreeRank = (n: number) => n <= FREE_RANKS;

/* ---------------- Japa milestones ---------------- */

export type JapaMilestone = { key: string; kind: "count" | "streak"; target: number; metal: Metal; free: boolean; name: Record<Lang, string>; line: Record<Lang, string> };

export const JAPA_MILESTONES: JapaMilestone[] = [
  { key: "mala1", kind: "count", target: 108, metal: "copper", free: true,
    name: { en: "First mala", hi: "पहली माला", bn: "প্রথম মালা" }, line: { en: "108 names", hi: "१०८ जप", bn: "১০৮ জপ" } },
  { key: "streak7", kind: "streak", target: 7, metal: "bronze", free: true,
    name: { en: "7-day streak", hi: "७ दिन की लय", bn: "৭ দিনের ধারা" }, line: { en: "Japa 7 days in a row", hi: "लगातार ७ दिन जप", bn: "টানা ৭ দিন জপ" } },
  { key: "streak21", kind: "streak", target: 21, metal: "silver", free: false,
    name: { en: "21-day streak", hi: "२१ दिन की लय", bn: "২১ দিনের ধারা" }, line: { en: "A habit is born", hi: "आदत बन गई", bn: "অভ্যাস তৈরি হল" } },
  { key: "streak40", kind: "streak", target: 40, metal: "silver", free: false,
    name: { en: "40-day sankalp", hi: "४० दिन का संकल्प", bn: "৪০ দিনের সংকল্প" }, line: { en: "A full mandala of practice", hi: "साधना का पूरा मंडल", bn: "সাধনার পূর্ণ মণ্ডল" } },
  { key: "mala108", kind: "count", target: 108 * 108, metal: "gold", free: false,
    name: { en: "108 malas", hi: "१०८ मालाएँ", bn: "১০৮ মালা" }, line: { en: "11,664 names", hi: "११,६६४ जप", bn: "১১,৬৬৪ জপ" } },
  { key: "mala1008", kind: "count", target: 1008 * 108, metal: "gold", free: false,
    name: { en: "1,008 malas", hi: "१,००८ मालाएँ", bn: "১,০০৮ মালা" }, line: { en: "1,08,864 names", hi: "१,०८,८६४ जप", bn: "১,০৮,৮৬৪ জপ" } },
  { key: "savalakh", kind: "count", target: 125000, metal: "gold", free: false,
    name: { en: "Sava lakh", hi: "सवा लाख", bn: "সোয়া লাখ" }, line: { en: "1,25,000 names, the traditional great count", hi: "१,२५,००० जप — परंपरागत महासंख्या", bn: "১,২৫,০০০ জপ — প্রথাগত মহাসংখ্যা" } },
];

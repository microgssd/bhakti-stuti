import type { Lang } from "./i18n";
import { SHOW } from "./switches";

export type MenuIcon = "book" | "bow" | "chariot" | "scroll" | "diya" | "music" | "bell" | "mala" | "cal" | "lamp" | "moon" | "home" | "quiz" | "bag" | "hands" | "niti" | "play";
export type MenuItem = { slug: string; icon: MenuIcon; label: Record<Lang, string>; sub: Record<Lang, string> };
export type MenuGroup = { id: string; label: Record<Lang, string>; blurb: Record<Lang, string>; items: MenuItem[] };

const L = (en: string, hi: string, bn: string) => ({ en, hi, bn });

/** The site's main menu: four groups. Shree AI, the language switch, sign-in and day/night sit beside it. */
const ALL: MenuGroup[] = [
  {
    id: "scriptures",
    label: L("Scriptures", "शास्त्र", "শাস্ত্র"),
    blurb: L("The Gita, the two great epics, Chanakya's wisdom and our history to read every day.", "गीता, दोनों महाकाव्य, चाणक्य का ज्ञान और हमारा इतिहास, रोज़ पढ़ने के लिए।", "গীতা, দুই মহাকাব্য, চাণক্যের জ্ঞান আর আমাদের ইতিহাস, রোজ পড়ার জন্য।"),
    items: [
      { slug: "gita", icon: "book", label: L("Bhagavad Gita", "भगवद्गीता", "ভগবদ্গীতা"), sub: L("700 verses with meaning", "700 श्लोक, अर्थ सहित", "৭০০ শ্লোক, অর্থসহ") },
      { slug: "ramayana", icon: "bow", label: L("Ramayana", "रामायण", "রামায়ণ"), sub: L("Valmiki's epic, kanda by kanda", "वाल्मीकि रामायण, कांड दर कांड", "বাল্মীকি রামায়ণ, কাণ্ড ধরে") },
      { slug: "mahabharata", icon: "chariot", label: L("Mahabharata", "महाभारत", "মহাভারত"), sub: L("The great epic, parva by parva", "महाकाव्य, पर्व दर पर्व", "মহাকাব্য, পর্ব ধরে") },
      { slug: "chanakya", icon: "niti", label: L("Chanakya Niti", "चाणक्य नीति", "চাণক্য নীতি"), sub: L("17 chapters of practical wisdom", "व्यावहारिक ज्ञान के 17 अध्याय", "ব্যবহারিক জ্ঞানের ১৭টি অধ্যায়") },
      { slug: "katha", icon: "scroll", label: L("History", "इतिहास", "ইতিহাস"), sub: L("Katha for every day", "रोज़ की कथा", "প্রতিদিনের কথা") },
    ],
  },
  {
    id: "puja",
    label: L("Puja & Path", "पूजा-पाठ", "পূজা-পাঠ"),
    blurb: L("Chalisas, aartis, bhajans and the right way to do your daily puja.", "चालीसा, आरती, भजन और रोज़ की पूजा की सही विधि।", "চালিশা, আরতি, ভজন আর রোজের পূজার সঠিক বিধি।"),
    items: [
      { slug: "path", icon: "diya", label: L("Chalisa & Aarti", "चालीसा-आरती", "চালিশা ও আরতি"), sub: L("Read along and listen", "पढ़ें और सुनें", "পড়ুন ও শুনুন") },
      { slug: "bhajan", icon: "music", label: L("Bhajans", "भजन", "ভজন"), sub: L("Daily playlists", "रोज़ की भजन सूची", "রোজের ভজন") },
      { slug: "vidhi", icon: "bell", label: L("Puja Vidhi", "पूजा विधि", "পূজা বিধি"), sub: L("Step-by-step rituals", "क्रम से पूजा", "ধাপে ধাপে পূজা") },
      { slug: "japa", icon: "mala", label: L("Japa", "जप", "জপ"), sub: L("Count 108 with a mala", "108 की माला", "১০৮ বার জপ") },
    ],
  },
  {
    id: "days",
    label: L("Sacred Days", "पावन दिन", "পুণ্য দিন"),
    blurb: L("Ekadashi, Purnima, festivals and fasts for your city.", "आपके शहर के लिए एकादशी, पूर्णिमा, पर्व और व्रत।", "আপনার শহরের একাদশী, পূর্ণিমা, উৎসব ও ব্রত।"),
    items: [
      { slug: "calendar", icon: "cal", label: L("Calendar", "पंचांग", "পঞ্জিকা"), sub: L("Ekadashi, Purnima, Amavasya", "एकादशी, पूर्णिमा, अमावस्या", "একাদশী, পূর্ণিমা, অমাবস্যা") },
      { slug: "timings", icon: "moon", label: L("Ekadashi and puja timings", "एकादशी और पूजा का समय", "একাদশী ও পূজার সময়"), sub: L("Durga, Lakshmi, Kali, Chhath", "दुर्गा, लक्ष्मी, काली, छठ", "দুর্গা, লক্ষ্মী, কালী, ছট") },
      { slug: "festivals", icon: "lamp", label: L("Festivals", "पर्व-त्योहार", "উৎসব"), sub: L("Dates and how to celebrate", "तिथि और विधि", "তিথি ও বিধি") },
      { slug: "vrat", icon: "moon", label: L("Vrat", "व्रत", "ব্রত"), sub: L("Fasts, katha and tracker", "व्रत, कथा और संकल्प", "ব্রত, কথা ও সংকল্প") },
    ],
  },
  {
    id: "life",
    label: L("Life", "जीवन", "জীবন"),
    blurb: L("Vastu for your home, a knowledge test, books, and a way to offer seva.", "घर के लिए वास्तु, ज्ञान परीक्षा, पुस्तकें और सेवा का अवसर।", "বাড়ির বাস্তু, জ্ঞানের পরীক্ষা, বই আর সেবার সুযোগ।"),
    items: [
      { slug: "vastu", icon: "home", label: L("Vastu", "वास्तु", "বাস্তু"), sub: L("For home and work", "घर और कार्यस्थल", "বাড়ি ও কাজের জায়গা") },
      { slug: "pariksha", icon: "quiz", label: L("Pariksha", "परीक्षा", "পরীক্ষা"), sub: L("Test your knowledge", "ज्ञान परखें", "জ্ঞান যাচাই") },
      { slug: "shop", icon: "bag", label: L("Shop", "दुकान", "দোকান"), sub: L("Books and PDFs", "पुस्तकें और PDF", "বই ও PDF") },
      { slug: "seva", icon: "hands", label: L("Seva", "सेवा", "সেবা"), sub: L("Support our mission", "हमारे संकल्प में सहयोग", "আমাদের সংকল্পে সহযোগিতা") },
      { slug: "learn", icon: "play", label: L("Watch & learn", "देखें और सीखें", "দেখুন ও শিখুন"), sub: L("Short videos on using the app", "ऐप चलाने के छोटे वीडियो", "অ্যাপ চালানোর ছোট ভিডিও") },
    ],
  },
];

/** What is switched off in lib/switches.ts leaves the menu too. */
const off = new Set([...(SHOW.seva ? [] : ["seva"])]);
const say = (g: MenuGroup): MenuGroup["blurb"] =>
  g.id === "puja" && !SHOW.youtube ? L("Chalisas, aartis and the right way to do your daily puja. Bhajans play in the app.", "चालीसा, आरती और रोज़ की पूजा की सही विधि। भजन ऐप में बजते हैं।", "চালিশা, আরতি আর রোজকার পূজার সঠিক নিয়ম। ভজন অ্যাপে বাজে।")
  : g.id === "life" && !SHOW.seva ? L("Vastu for your home, a knowledge test and books.", "घर के लिए वास्तु, ज्ञान परीक्षा और पुस्तकें।", "বাড়ির জন্য বাস্তু, জ্ঞান পরীক্ষা আর বই।")
  : g.blurb;
const name = (i: MenuItem): MenuItem =>
  SHOW.youtube ? i
  : i.slug === "learn" ? { ...i, label: L("How to use the app", "ऐप कैसे चलाएँ", "অ্যাপ কীভাবে চালাবেন"), sub: L("Simple steps with pictures", "चित्रों के साथ आसान चरण", "ছবিসহ সহজ ধাপ") }
  : i.slug === "bhajan" ? { ...i, sub: L("Play only in the app", "केवल ऐप में बजते हैं", "শুধু অ্যাপেই বাজে") }
  : i.slug === "path" ? { ...i, sub: L("Read with meaning", "अर्थ के साथ पढ़ें", "অর্থসহ পড়ুন") }
  : i;
export const MENU: MenuGroup[] = ALL.map((g) => ({ ...g, blurb: say(g), items: g.items.filter((i) => !off.has(i.slug)).map(name) }));

export const MENU_ICON: Record<MenuIcon, string> = {
  book: "M4 5c3-1 6-1 8 1v14c-2-2-5-2-8-1zM20 5c-3-1-6-1-8 1v14c2-2 5-2 8-1z",
  bow: "M6 3c6 4 6 14 0 18M6 3v18M4 12h16l-3-2m3 2-3 2",
  chariot: "M8 14V6h8l2 5H8M14 17h6M5 17a3 3 0 1 0 6 0 3 3 0 1 0-6 0",
  scroll: "M6 4h11a2 2 0 0 1 0 4H8M6 4a2 2 0 0 0 0 4v10a2 2 0 0 0 4 0V8M10 18h9",
  diya: "M4 13h16c-1 4-4 6-8 6s-7-2-8-6zM12 11c-2-2-1-5 0-7 1 2 2 5 0 7z",
  music: "M9 18V6l10-2v12M4 18a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M14 16a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0",
  bell: "M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0",
  mala: "M5 11a7 7 0 1 0 14 0 7 7 0 1 0-14 0M12 18v3M11 4a1 1 0 1 0 2 0 1 1 0 1 0-2 0",
  cal: "M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM4 10h16M9 3v4M15 3v4",
  lamp: "M12 3c-2 3-2 5 0 7 2-2 2-4 0-7zM7 13h10l-2 4H9zM9 21h6M12 17v4",
  moon: "M19 15A8 8 0 1 1 10 4a6 6 0 0 0 9 11z",
  home: "M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6",
  quiz: "M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0M10 10a2 2 0 1 1 3 2c-1 .5-1 1-1 2M12 17v.01",
  bag: "M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0",
  niti: "M5 20 17 8M17 8c1-3 3-4 5-4-1 2-1 4-4 5M14 11l2 2M4 6h8M4 10h5",
  play: "M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM10.500 9l4 3-4 3z",
  hands: "M12 21V11c0-2-.4-4.5-1.5-6.5-.4-.7-1.4-.7-1.7 0-.7 1.8-.7 4-.4 6l-2.2 3.6c-.7 1.4-.7 3 0 4l1.8 2.9M12 21V11c0-2 .4-4.5 1.5-6.5.4-.7 1.4-.7 1.7 0 .7 1.8.7 4 .4 6l2.2 3.6c.7 1.4.7 3 0 4l-1.8 2.9",
};

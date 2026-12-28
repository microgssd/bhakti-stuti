import type { Lang } from "./i18n";
import { SHOW } from "./switches";

type Tile = [string, string, string, string]; // href, icon, title, line
const en = {
  explore: "Explore Bhakti-Stuti",
  exploreSub: "Everything on the site at a glance — tap any card to go deeper.",
  seeMore: "See more",
  readMore: "Read more",
  upcoming: "Coming up — puja guides",
  upcomingSub: "Step-by-step vidhi with samagri and mantras for the next festivals.",
  allVidhi: "All {n} vidhis",
  vastu: "Vastu at a glance",
  vastuSub: "Where things belong in a home, by direction.",
  vastuMore: "Open the Vastu guide",
  pdfs: "PDF books",
  pdfsSub: "Vrat kathas, panchalis and guides — read on your phone, print at home.",
  pdfsMore: "Visit the shop",
  gitaMore: "All 18 chapters",
  tiles: [
    ["vidhi", "thali", "Vidhi", "How to do every puja — samagri, steps, mantras."],
    ["vrat", "mala", "Vrat sankalp", "Solah Somvar, Ekadashi and more, with a tracker."],
    ["festivals", "flame", "Festival kits", "Dates for your city and simple steps."],
    ["japa", "mala", "Japa counter", "Count your mala and keep a daily streak."],
    ["vastu", "home", "Vastu", "Eight directions and room-by-room guidance."],
    ["shop", "book", "PDF books", "Devotional books to read and print."],
    ["ask", "om", "Shree AI", "Ask anything — every answer cites its verse."],
    ["chalisa", "bell", "Chalisa & aarti", "Hanuman Chalisa, aartis and stutis."],
    ["ramayana", "gada", "Ramayana", "Valmiki, Tulsidas and Krittibas."],
    ["mahabharata", "shankh", "Mahabharata", "The 18 parvas, retold chapter by chapter."],
    ["calendar", "moon", "Panchang", "Tithis, Ekadashi and parana for your city."],
    ["bhajan", "peacock", "Bhajans", "A playlist for every day of the week."],
  ] as Tile[],
};
type Dict = typeof en;
const hi: Dict = {
  explore: "भक्ति-स्तुति में देखें",
  exploreSub: "साइट की हर चीज़ एक झलक में — किसी भी कार्ड पर टैप कर आगे पढ़ें।",
  seeMore: "और देखें",
  readMore: "आगे पढ़ें",
  upcoming: "आगामी — पूजा विधि",
  upcomingSub: "अगले पर्वों की चरणबद्ध विधि, सामग्री और मंत्र सहित।",
  allVidhi: "सभी {n} विधियाँ",
  vastu: "वास्तु एक झलक में",
  vastuSub: "दिशा के अनुसार घर में क्या कहाँ हो।",
  vastuMore: "वास्तु मार्गदर्शिका खोलें",
  pdfs: "PDF पुस्तकें",
  pdfsSub: "व्रत कथाएँ, पांचाली और मार्गदर्शिकाएँ — फ़ोन पर पढ़ें, घर पर छापें।",
  pdfsMore: "दुकान देखें",
  gitaMore: "सभी 18 अध्याय",
  tiles: [
    ["vidhi", "thali", "विधि", "हर पूजा कैसे करें — सामग्री, चरण, मंत्र।"],
    ["vrat", "mala", "व्रत संकल्प", "सोलह सोमवार, एकादशी आदि, ट्रैकर सहित।"],
    ["festivals", "flame", "पर्व किट", "आपके नगर की तिथि और सरल विधि।"],
    ["japa", "mala", "जप काउंटर", "माला गिनें और रोज़ की लय रखें।"],
    ["vastu", "home", "वास्तु", "आठ दिशाएँ और कमरे-दर-कमरे सुझाव।"],
    ["shop", "book", "PDF पुस्तकें", "पढ़ने और छापने योग्य भक्ति पुस्तकें।"],
    ["ask", "om", "श्री AI", "कुछ भी पूछें — हर उत्तर में श्लोक का संदर्भ।"],
    ["chalisa", "bell", "चालीसा और आरती", "हनुमान चालीसा, आरतियाँ और स्तुतियाँ।"],
    ["ramayana", "gada", "रामायण", "वाल्मीकि, तुलसीदास और कृत्तिवास।"],
    ["mahabharata", "shankh", "महाभारत", "18 पर्व, अध्याय दर अध्याय।"],
    ["calendar", "moon", "पंचांग", "आपके नगर की तिथि, एकादशी और पारण।"],
    ["bhajan", "peacock", "भजन", "सप्ताह के हर दिन की प्लेलिस्ट।"],
  ],
};
const bn: Dict = {
  explore: "ভক্তি-স্তুতিতে ঘুরে দেখুন",
  exploreSub: "সাইটের সবকিছু এক নজরে — যেকোনো কার্ডে টিপে বিস্তারিত পড়ুন।",
  seeMore: "আরও দেখুন",
  readMore: "আরও পড়ুন",
  upcoming: "আসছে — পুজোর বিধি",
  upcomingSub: "আগামী পার্বণগুলির ধাপে ধাপে বিধি, ফর্দ আর মন্ত্র সহ।",
  allVidhi: "সব {n}টি বিধি",
  vastu: "এক নজরে বাস্তু",
  vastuSub: "দিক অনুযায়ী বাড়িতে কী কোথায় থাকবে।",
  vastuMore: "বাস্তু নির্দেশিকা খুলুন",
  pdfs: "PDF বই",
  pdfsSub: "ব্রতকথা, পাঁচালী ও নির্দেশিকা — ফোনে পড়ুন, বাড়িতে ছাপুন।",
  pdfsMore: "দোকানে যান",
  gitaMore: "সব ১৮টি অধ্যায়",
  tiles: [
    ["vidhi", "thali", "বিধি", "প্রতিটি পুজো কীভাবে — ফর্দ, ধাপ, মন্ত্র।"],
    ["vrat", "mala", "ব্রত সংকল্প", "ষোলো সোমবার, একাদশী ইত্যাদি, ট্র্যাকার সহ।"],
    ["festivals", "flame", "উৎসব কিট", "আপনার শহরের তারিখ আর সহজ নিয়ম।"],
    ["japa", "mala", "জপ কাউন্টার", "মালা গুনুন, রোজের ধারা রাখুন।"],
    ["vastu", "home", "বাস্তু", "আট দিক আর ঘর ধরে ধরে পরামর্শ।"],
    ["shop", "book", "PDF বই", "পড়ার ও ছাপার মতো ভক্তিগ্রন্থ।"],
    ["ask", "om", "শ্রী AI", "যা খুশি জিজ্ঞেস করুন — প্রতিটি উত্তরে শ্লোকের সূত্র।"],
    ["chalisa", "bell", "চালিশা ও আরতি", "হনুমান চালিসা, আরতি ও স্তুতি।"],
    ["ramayana", "gada", "রামায়ণ", "বাল্মীকি, তুলসীদাস ও কৃত্তিবাস।"],
    ["mahabharata", "shankh", "মহাভারত", "১৮ পর্ব, অধ্যায় ধরে।"],
    ["calendar", "moon", "পঞ্জিকা", "আপনার শহরের তিথি, একাদশী ও পারণ।"],
    ["bhajan", "peacock", "ভজন", "সপ্তাহের প্রতিদিনের প্লেলিস্ট।"],
  ],
};
/** While YouTube is off (lib/switches.ts), the timings take the place of the bhajans. */
const TIMES: Record<Lang, Tile> = {
  en: ["timings", "peacock", "Puja timings", "Ekadashi, Purnima and pujas, with exact times."],
  hi: ["timings", "peacock", "पूजा का समय", "एकादशी, पूर्णिमा और पूजाएँ, सही समय के साथ।"],
  bn: ["timings", "peacock", "পূজার সময়", "একাদশী, পূর্ণিমা ও পূজা, সঠিক সময়সহ।"],
};
export const ht = (lang: Lang): Dict => {
  const d = lang === "hi" ? hi : lang === "bn" ? bn : en;
  return SHOW.youtube ? d : { ...d, tiles: d.tiles.map((x) => (x[0] === "bhajan" ? TIMES[lang] : x)) };
};

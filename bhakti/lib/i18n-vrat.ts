import type { Lang } from "./i18n";

const S = {
  en: {
    title: "Vrat & katha", sub: "Weekly, monthly and regional vratas kept across India — katha, vidhi, food and udyapan, with the next dates for your city. Members can take a sankalp on the weekly vrats and track every week.",
    all: "All", next: "Next", nextInCity: "Next in your city", city: "City", today: "Today", none: "No date in the next two years for this city.",
    note: "Worked out for your city; your family’s panjika and custom decide.", loading: "Working out dates…",
    howTo: "How to keep it", appTrack: "Track this vrat week by week in the Bhakti-Stuti app.", count: "vratas", stotraPath: "Stotra path",
  },
  hi: {
    title: "व्रत और कथा", sub: "पूरे भारत में रखे जाने वाले साप्ताहिक, मासिक और क्षेत्रीय व्रत — कथा, विधि, आहार और उद्यापन, आपके शहर की आगामी तिथियों के साथ। सदस्य साप्ताहिक व्रतों का संकल्प लेकर हर सप्ताह की प्रगति देख सकते हैं।",
    all: "सभी", next: "अगला", nextInCity: "आपके शहर में आगे", city: "शहर", today: "आज", none: "इस शहर के लिए अगले दो वर्षों में कोई तिथि नहीं।",
    note: "आपके शहर के अनुसार गणना; आपके परिवार का पंचांग और रीति अंतिम है।", loading: "तिथियाँ निकाली जा रही हैं…",
    howTo: "विधि", appTrack: "इस व्रत की हर सप्ताह की प्रगति भक्ति-स्तुति ऐप में रखें।", count: "व्रत", stotraPath: "स्तोत्र पाठ",
  },
  bn: {
    title: "ব্রত ও কথা", sub: "সারা ভারতে পালিত সাপ্তাহিক, মাসিক ও আঞ্চলিক ব্রত — কথা, বিধি, আহার ও উদ্যাপন, আপনার শহরের আগামী তারিখসহ। সদস্যরা সাপ্তাহিক ব্রতের সংকল্প নিয়ে প্রতি সপ্তাহের অগ্রগতি দেখতে পারেন।",
    all: "সব", next: "পরের", nextInCity: "আপনার শহরে সামনে", city: "শহর", today: "আজ", none: "এই শহরের জন্য আগামী দু’বছরে তারিখ নেই।",
    note: "আপনার শহর অনুযায়ী হিসেব; পরিবারের পঞ্জিকা ও রীতিই শেষ কথা।", loading: "তারিখ হিসেব হচ্ছে…",
    howTo: "পালনের নিয়ম", appTrack: "এই ব্রতের প্রতি সপ্তাহের অগ্রগতি ভক্তি-স্তুতি অ্যাপে রাখুন।", count: "ব্রত", stotraPath: "স্তোত্র পাঠ",
  },
} satisfies Record<Lang, Record<string, string>>;

export const vrt = (l: Lang) => S[l];

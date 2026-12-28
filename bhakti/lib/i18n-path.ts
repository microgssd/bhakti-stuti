import type { Lang } from "./i18n";
import { SHOW } from "./switches";
const S = {
  en: { title: "Chalisa, aarti & stotra", sub: "The prayers recited at home every day, in their original words — read them in Devanagari, Bengali script or English letters, and play the bhajan while you read.",
    all: "All", chalisa: "Chalisa", aarti: "Aarti sangrah", stotra: "Stotra & ashtakam", lines: "lines", by: "by", listen: "Play while you read", noVideo: "Recording coming soon",
    script: "Read in", size: "Text size", forVrat: "Recited on", back: "All chalisas & aartis", withMeaning: "with meaning", verified: "Text checked line by line; small typing errors corrected.",
    sa: "original Sanskrit", hi: "original Hindi", related: "Chalisa & aarti for this vrat", playerNote: "The bhajan keeps playing in the small player while you scroll." },
  hi: { title: "चालीसा, आरती और स्तोत्र", sub: "घर-घर में रोज़ पढ़ी जाने वाली प्रार्थनाएँ, मूल शब्दों में — देवनागरी, बांग्ला लिपि या अंग्रेज़ी अक्षरों में पढ़ें और साथ में भजन चलाएँ।",
    all: "सभी", chalisa: "चालीसा", aarti: "आरती संग्रह", stotra: "स्तोत्र और अष्टक", lines: "पंक्तियाँ", by: "रचयिता", listen: "पढ़ते हुए सुनें", noVideo: "रिकॉर्डिंग जल्द",
    script: "लिपि", size: "अक्षर का आकार", forVrat: "इन व्रतों में पाठ", back: "सभी चालीसा और आरती", withMeaning: "अर्थ सहित", verified: "पाठ पंक्ति-दर-पंक्ति जाँचा गया; छोटी टंकण त्रुटियाँ सुधारी गईं।",
    sa: "मूल संस्कृत", hi: "मूल हिन्दी", related: "इस व्रत की चालीसा और आरती", playerNote: "पढ़ते समय भजन छोटे प्लेयर में चलता रहेगा।" },
  bn: { title: "চালিশা, আরতি ও স্তোত্র", sub: "ঘরে ঘরে রোজ পড়া প্রার্থনা, মূল শব্দে — দেবনাগরী, বাংলা হরফ বা ইংরেজি অক্ষরে পড়ুন, পড়ার সময় ভজন চালান।",
    all: "সব", chalisa: "চালিশা", aarti: "আরতি সংগ্রহ", stotra: "স্তোত্র ও অষ্টক", lines: "লাইন", by: "রচয়িতা", listen: "পড়তে পড়তে শুনুন", noVideo: "রেকর্ডিং শীঘ্রই",
    script: "হরফ", size: "লেখার মাপ", forVrat: "এই ব্রতে পাঠ", back: "সব চালিশা ও আরতি", withMeaning: "অর্থসহ", verified: "পাঠ লাইন ধরে মিলিয়ে দেখা হয়েছে; ছোটখাটো টাইপের ভুল ঠিক করা হয়েছে।",
    sa: "মূল সংস্কৃত", hi: "মূল হিন্দি", related: "এই ব্রতের চালিশা ও আরতি", playerNote: "পড়ার সময় ভজন ছোট প্লেয়ারে বাজতে থাকবে।" },
} satisfies Record<Lang, Record<string, string>>;
/** No bhajan videos on the site for now (lib/switches.ts): the page does not promise them. */
const SUB: Record<Lang, string> = {
  en: "The prayers recited at home every day, in their original words. Read them in Devanagari, Bengali script or English letters.",
  hi: "घर-घर में रोज़ पढ़ी जाने वाली प्रार्थनाएँ, मूल शब्दों में। देवनागरी, बांग्ला लिपि या अंग्रेज़ी अक्षरों में पढ़ें।",
  bn: "ঘরে ঘরে রোজ পড়া প্রার্থনা, মূল শব্দে। দেবনাগরী, বাংলা হরফ বা ইংরেজি অক্ষরে পড়ুন।",
};
export const pt = (l: Lang) => (SHOW.youtube ? S[l] : { ...S[l], sub: SUB[l] });

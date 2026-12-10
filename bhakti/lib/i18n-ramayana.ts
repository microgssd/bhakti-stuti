import type { Lang } from "./i18n";
import type { RamEdition } from "./content";

type Dict = {
  readIn: string;
  editions: Record<RamEdition, string>;
  editionNotes: Record<RamEdition, string>;
  soon: string;
  sarga: string;
  sargas: string;
  section: string;
  sections: string;
  blocks: Record<"chaupai" | "doha" | "chhand" | "shloka", string>;
  shloka: string;
  shlokas: string;
  explainSarga: string;
  explainManas: string;
  startOfKanda: string;
  credits: Record<RamEdition, string>;
  kbOcr: string;
  title: string;
  sub: string;
};

const en: Dict = {
  readIn: "Read in",
  editions: { en: "English", sa: "संस्कृत", manas: "हिंदी · मानस", kb: "বাংলা · কৃত্তিবাসী" },
  editionNotes: {
    en: "Valmiki's Ramayana in English verse by Ralph T. H. Griffith (1870–74)",
    sa: "Valmiki's original Sanskrit, every sarga and shloka",
    manas: "Goswami Tulsidas's Shri Ramcharitmanas in its original Awadhi",
    kb: "Krittibas Ojha's Bengali Ramayan (15th century)",
  },
  soon: "coming soon",
  sarga: "Sarga", sargas: "sargas", section: "Section", sections: "sections",
  blocks: { chaupai: "Chaupai", doha: "Doha / Soratha", chhand: "Chhand", shloka: "Shloka" },
  shloka: "shloka", shlokas: "shlokas",
  explainSarga: "Explain Valmiki Ramayana {kanda}, sarga {n} simply — what happens and what it teaches",
  explainManas: "Explain Ramcharitmanas {kanda}, doha {n} simply — what happens and what it teaches",
  startOfKanda: "The editions are divided differently, so this opens at the start of the kand.",
  kbOcr: "This Bengali text was read from a 1932 printed book by OCR and checked automatically. Some letters may still be wrong — if you spot a mistake, please tell us.",
  credits: {
    en: "English verse translation by Ralph T. H. Griffith (1870–74) — public domain.",
    sa: "Sanskrit text of the Valmiki Ramayana as transcribed on Sanskrit Wikisource (CC BY-SA 4.0), via the valmiki-ramayana dataset by csy20.",
    manas: "Shri Ramcharitmanas by Goswami Tulsidas (16th century) — public domain; text from the Ramcharitmanas dataset by WirelessAlien (IIT Kanpur source).",
    kb: "Krittibasi Ramayan by Krittibas Ojha (15th century) — public domain. Verse text read by OCR from the 1932 Indian Press edition (ed. Nayanchandra Mukhopadhyay); the editor's notes and pictures are omitted.",
  },
  title: "Ramayana",
  sub: "Read Valmiki's Ramayana in English or the original Sanskrit, Tulsidas's Ramcharitmanas in Hindi, and the Bengali Krittibasi Ramayan.",
};

const hi: Dict = {
  readIn: "इसमें पढ़ें",
  editions: en.editions,
  editionNotes: {
    en: "वाल्मीकि रामायण — राल्फ़ ग्रिफ़िथ का अंग्रेज़ी पद्य अनुवाद (1870–74)",
    sa: "वाल्मीकि रामायण का मूल संस्कृत पाठ — हर सर्ग, हर श्लोक",
    manas: "गोस्वामी तुलसीदास कृत श्रीरामचरितमानस — मूल अवधी",
    kb: "कृत्तिवास ओझा कृत बांग्ला रामायण (15वीं शताब्दी)",
  },
  soon: "जल्द आ रहा है",
  sarga: "सर्ग", sargas: "सर्ग", section: "दोहा", sections: "दोहे",
  blocks: { chaupai: "चौपाई", doha: "दोहा / सोरठा", chhand: "छंद", shloka: "श्लोक" },
  shloka: "श्लोक", shlokas: "श्लोक",
  explainSarga: "वाल्मीकि रामायण {kanda}, सर्ग {n} को सरल भाषा में समझाइए — क्या होता है और क्या सिखाता है",
  explainManas: "रामचरितमानस {kanda}, दोहा {n} को सरल भाषा में समझाइए — क्या होता है और क्या सिखाता है",
  startOfKanda: "ये संस्करण अलग तरह से बँटे हैं, इसलिए यह काण्ड की शुरुआत से खुलता है।",
  kbOcr: "यह बांग्ला पाठ 1932 की छपी पुस्तक से OCR द्वारा पढ़ा गया है और स्वचालित रूप से जाँचा गया है। कुछ अक्षर अब भी गलत हो सकते हैं — कोई त्रुटि दिखे तो हमें बताएँ।",
  credits: {
    en: "राल्फ़ ग्रिफ़िथ का अंग्रेज़ी पद्य अनुवाद (1870–74) — सार्वजनिक डोमेन।",
    sa: "वाल्मीकि रामायण का संस्कृत पाठ — संस्कृत विकिस्रोत (CC BY-SA 4.0), csy20 के valmiki-ramayana डेटासेट से।",
    manas: "गोस्वामी तुलसीदास कृत श्रीरामचरितमानस (16वीं शताब्दी) — सार्वजनिक डोमेन; पाठ WirelessAlien के Ramcharitmanas डेटासेट से (स्रोत: IIT कानपुर)।",
    kb: "कृत्तिवास ओझा कृत कृत्तिवासी रामायण (15वीं शताब्दी) — सार्वजनिक डोमेन। पाठ 1932 के इंडियन प्रेस संस्करण (सं. नयनचंद्र मुखोपाध्याय) से OCR द्वारा लिया गया है; संपादक की टिप्पणियाँ और चित्र शामिल नहीं हैं।",
  },
  title: "रामायण",
  sub: "वाल्मीकि रामायण अंग्रेज़ी या मूल संस्कृत में, तुलसीदास का श्रीरामचरितमानस हिंदी में, और बांग्ला कृत्तिवासी रामायण पढ़ें।",
};

const bn: Dict = {
  readIn: "যে ভাষায় পড়বেন",
  editions: en.editions,
  editionNotes: {
    en: "বাল্মীকি রামায়ণ — রালফ গ্রিফিথের ইংরেজি পদ্যানুবাদ (১৮৭০–৭৪)",
    sa: "বাল্মীকি রামায়ণের মূল সংস্কৃত — প্রতিটি সর্গ ও শ্লোক",
    manas: "গোস্বামী তুলসীদাসের শ্রীরামচরিতমানস — মূল অবধি ভাষায়",
    kb: "কৃত্তিবাস ওঝার বাংলা রামায়ণ (পঞ্চদশ শতক)",
  },
  soon: "শীঘ্রই আসছে",
  sarga: "সর্গ", sargas: "সর্গ", section: "দোহা", sections: "দোহা",
  blocks: { chaupai: "চৌপাই", doha: "দোহা / সোরঠা", chhand: "ছন্দ", shloka: "শ্লোক" },
  shloka: "শ্লোক", shlokas: "শ্লোক",
  explainSarga: "বাল্মীকি রামায়ণ {kanda}, সর্গ {n} সহজ ভাষায় বুঝিয়ে দিন — কী ঘটে আর কী শিক্ষা দেয়",
  explainManas: "রামচরিতমানস {kanda}, দোহা {n} সহজ ভাষায় বুঝিয়ে দিন — কী ঘটে আর কী শিক্ষা দেয়",
  startOfKanda: "সংস্করণগুলো আলাদাভাবে ভাগ করা, তাই এটি কাণ্ডের শুরু থেকে খুলছে।",
  kbOcr: "এই বাংলা পাঠ ১৯৩২ সালের ছাপা বই থেকে OCR-এ পড়া ও স্বয়ংক্রিয়ভাবে যাচাই করা। কিছু অক্ষর এখনও ভুল থাকতে পারে — কোনো ভুল চোখে পড়লে আমাদের জানান।",
  credits: {
    en: "রালফ গ্রিফিথের ইংরেজি পদ্যানুবাদ (১৮৭০–৭৪) — পাবলিক ডোমেন।",
    sa: "বাল্মীকি রামায়ণের সংস্কৃত পাঠ — সংস্কৃত উইকিসংকলন (CC BY-SA 4.0), csy20-এর valmiki-ramayana ডেটাসেট থেকে।",
    manas: "গোস্বামী তুলসীদাসের শ্রীরামচরিতমানস (ষোড়শ শতক) — পাবলিক ডোমেন; পাঠ WirelessAlien-এর Ramcharitmanas ডেটাসেট থেকে (উৎস: IIT কানপুর)।",
    kb: "কৃত্তিবাস ওঝা রচিত কৃত্তিবাসী রামায়ণ (পঞ্চদশ শতক) — পাবলিক ডোমেন। পাঠ ১৯৩২ সালের ইণ্ডিয়ান প্রেস সংস্করণ (সম্পাদক নয়নচন্দ্র মুখোপাধ্যায়) থেকে OCR-এ নেওয়া; সম্পাদকের টীকা ও ছবি বাদ দেওয়া হয়েছে।",
  },
  title: "রামায়ণ",
  sub: "বাল্মীকি রামায়ণ ইংরেজিতে বা মূল সংস্কৃতে, তুলসীদাসের রামচরিতমানস হিন্দিতে, আর বাংলা কৃত্তিবাসী রামায়ণ পড়ুন।",
};

export const ramT = (lang: Lang): Dict => ({ en, hi, bn })[lang];

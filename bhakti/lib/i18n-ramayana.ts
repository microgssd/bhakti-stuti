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
  notGriffith: string;
  duttSection: string;
  readDutt: string;
  duttExtra: string;
  sargaOf: string;
  title: string;
  sub: string;
};

const en: Dict = {
  readIn: "Read in",
  editions: { en: "English · Griffith", dutt: "English · Dutt", sa: "संस्कृत", manas: "हिंदी · मानस", kb: "বাংলা · কৃত্তিবাসী" },
  editionNotes: {
    en: "Valmiki's Ramayana in English verse by Ralph T. H. Griffith (1870–74) — he left out some cantos and the Uttara Kanda",
    dutt: "Valmiki's complete Ramayana in English prose by Manmatha Nath Dutt (1891–94), all seven kandas",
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
  notGriffith: "Not in Griffith's translation",
  duttSection: "Section",
  readDutt: "Read it in Dutt's English",
  duttExtra: "This section is in Dutt's text but has no matching sarga in the Sanskrit edition on this site (it is one of the passages some manuscripts add).",
  sargaOf: "Valmiki sarga",
  kbOcr: "This Bengali text was read from a 1932 printed book by OCR and checked automatically. Some letters may still be wrong — if you spot a mistake, please tell us.",
  credits: {
    en: "English verse translation by Ralph T. H. Griffith (1870–74) — public domain.",
    dutt: "English prose translation by Manmatha Nath Dutt (Calcutta, 1891–94) — public domain; text via Pustakālaya (Classics in Translation). Dutt's sections are numbered in order here and matched to Valmiki's sargas for the pictures.",
    sa: "Sanskrit text of the Valmiki Ramayana as transcribed on Sanskrit Wikisource (CC BY-SA 4.0), via the valmiki-ramayana dataset by csy20.",
    manas: "Shri Ramcharitmanas by Goswami Tulsidas (16th century) — public domain; text from the Ramcharitmanas dataset by WirelessAlien (IIT Kanpur source).",
    kb: "Krittibasi Ramayan by Krittibas Ojha (15th century) — public domain. Verse text read by OCR from the 1932 Indian Press edition (ed. Nayanchandra Mukhopadhyay); the editor's notes and pictures are omitted.",
  },
  title: "Ramayana",
  sub: "Read Valmiki's Ramayana in English (Griffith's verse or Dutt's complete prose) or the original Sanskrit, Tulsidas's Ramcharitmanas in Hindi, and the Bengali Krittibasi Ramayan.",
};

const hi: Dict = {
  readIn: "इसमें पढ़ें",
  editions: en.editions,
  editionNotes: {
    en: "वाल्मीकि रामायण — राल्फ़ ग्रिफ़िथ का अंग्रेज़ी पद्य अनुवाद (1870–74); कुछ सर्ग और उत्तरकांड इसमें नहीं हैं",
    dutt: "संपूर्ण वाल्मीकि रामायण — मन्मथनाथ दत्त का अंग्रेज़ी गद्य अनुवाद (1891–94), सातों कांड",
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
  notGriffith: "ग्रिफ़िथ के अनुवाद में नहीं",
  duttSection: "खंड",
  readDutt: "दत्त के अंग्रेज़ी अनुवाद में पढ़ें",
  duttExtra: "यह खंड दत्त के पाठ में है, पर इस साइट के संस्कृत संस्करण में इसका कोई सर्ग नहीं है (यह उन अंशों में से है जो कुछ पांडुलिपियों में जुड़े मिलते हैं)।",
  sargaOf: "वाल्मीकि सर्ग",
  kbOcr: "यह बांग्ला पाठ 1932 की छपी पुस्तक से OCR द्वारा पढ़ा गया है और स्वचालित रूप से जाँचा गया है। कुछ अक्षर अब भी गलत हो सकते हैं — कोई त्रुटि दिखे तो हमें बताएँ।",
  credits: {
    en: "राल्फ़ ग्रिफ़िथ का अंग्रेज़ी पद्य अनुवाद (1870–74) — सार्वजनिक डोमेन।",
    dutt: "मन्मथनाथ दत्त का अंग्रेज़ी गद्य अनुवाद (कलकत्ता, 1891–94) — सार्वजनिक डोमेन; पाठ पुस्तकालय (Classics in Translation) से। दत्त के खंड यहाँ क्रम से गिने गए हैं और चित्रों के लिए वाल्मीकि के सर्गों से मिलाए गए हैं।",
    sa: "वाल्मीकि रामायण का संस्कृत पाठ — संस्कृत विकिस्रोत (CC BY-SA 4.0), csy20 के valmiki-ramayana डेटासेट से।",
    manas: "गोस्वामी तुलसीदास कृत श्रीरामचरितमानस (16वीं शताब्दी) — सार्वजनिक डोमेन; पाठ WirelessAlien के Ramcharitmanas डेटासेट से (स्रोत: IIT कानपुर)।",
    kb: "कृत्तिवास ओझा कृत कृत्तिवासी रामायण (15वीं शताब्दी) — सार्वजनिक डोमेन। पाठ 1932 के इंडियन प्रेस संस्करण (सं. नयनचंद्र मुखोपाध्याय) से OCR द्वारा लिया गया है; संपादक की टिप्पणियाँ और चित्र शामिल नहीं हैं।",
  },
  title: "रामायण",
  sub: "वाल्मीकि रामायण अंग्रेज़ी (ग्रिफ़िथ का पद्य या दत्त का संपूर्ण गद्य) या मूल संस्कृत में, तुलसीदास का श्रीरामचरितमानस हिंदी में, और बांग्ला कृत्तिवासी रामायण पढ़ें।",
};

const bn: Dict = {
  readIn: "যে ভাষায় পড়বেন",
  editions: en.editions,
  editionNotes: {
    en: "বাল্মীকি রামায়ণ — রালফ গ্রিফিথের ইংরেজি পদ্যানুবাদ (১৮৭০–৭৪); কিছু সর্গ ও উত্তরকাণ্ড এতে নেই",
    dutt: "সম্পূর্ণ বাল্মীকি রামায়ণ — মন্মথনাথ দত্তের ইংরেজি গদ্যানুবাদ (১৮৯১–৯৪), সাতটি কাণ্ডই",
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
  notGriffith: "গ্রিফিথের অনুবাদে নেই",
  duttSection: "খণ্ড",
  readDutt: "দত্তের ইংরেজি অনুবাদে পড়ুন",
  duttExtra: "এই খণ্ডটি দত্তের পাঠে আছে, কিন্তু এই সাইটের সংস্কৃত সংস্করণে এর কোনো সর্গ নেই (কিছু পাণ্ডুলিপিতে যোগ হওয়া অংশগুলির একটি)।",
  sargaOf: "বাল্মীকি সর্গ",
  kbOcr: "এই বাংলা পাঠ ১৯৩২ সালের ছাপা বই থেকে OCR-এ পড়া ও স্বয়ংক্রিয়ভাবে যাচাই করা। কিছু অক্ষর এখনও ভুল থাকতে পারে — কোনো ভুল চোখে পড়লে আমাদের জানান।",
  credits: {
    en: "রালফ গ্রিফিথের ইংরেজি পদ্যানুবাদ (১৮৭০–৭৪) — পাবলিক ডোমেন।",
    dutt: "মন্মথনাথ দত্তের ইংরেজি গদ্যানুবাদ (কলকাতা, ১৮৯১–৯৪) — পাবলিক ডোমেন; পাঠ পুস্তকালয় (Classics in Translation) থেকে। দত্তের খণ্ডগুলি এখানে ক্রমানুসারে গোনা ও ছবির জন্য বাল্মীকির সর্গের সঙ্গে মেলানো হয়েছে।",
    sa: "বাল্মীকি রামায়ণের সংস্কৃত পাঠ — সংস্কৃত উইকিসংকলন (CC BY-SA 4.0), csy20-এর valmiki-ramayana ডেটাসেট থেকে।",
    manas: "গোস্বামী তুলসীদাসের শ্রীরামচরিতমানস (ষোড়শ শতক) — পাবলিক ডোমেন; পাঠ WirelessAlien-এর Ramcharitmanas ডেটাসেট থেকে (উৎস: IIT কানপুর)।",
    kb: "কৃত্তিবাস ওঝা রচিত কৃত্তিবাসী রামায়ণ (পঞ্চদশ শতক) — পাবলিক ডোমেন। পাঠ ১৯৩২ সালের ইণ্ডিয়ান প্রেস সংস্করণ (সম্পাদক নয়নচন্দ্র মুখোপাধ্যায়) থেকে OCR-এ নেওয়া; সম্পাদকের টীকা ও ছবি বাদ দেওয়া হয়েছে।",
  },
  title: "রামায়ণ",
  sub: "বাল্মীকি রামায়ণ ইংরেজিতে (গ্রিফিথের পদ্য বা দত্তের সম্পূর্ণ গদ্য) বা মূল সংস্কৃতে, তুলসীদাসের রামচরিতমানস হিন্দিতে, আর বাংলা কৃত্তিবাসী রামায়ণ পড়ুন।",
};

export const ramT = (lang: Lang): Dict => ({ en, hi, bn })[lang];

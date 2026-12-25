/** Words for the puja and Ekadashi timings (no calculation here, so pages in the browser can use it). */
import { num, type Lang } from "./i18n";
import type { Ekadashi } from "./panchang";

export type T3 = Record<Lang, string>;
const t3 = (en: string, hi: string, bn: string): T3 => ({ en, hi, bn });

/** What a time is for. */
export const RITE = {
  puja: t3("Puja time", "पूजा का समय", "পূজার সময়"),
  tarpan: t3("Tarpan", "तर्पण", "তর্পণ"),
  bodhon: t3("Bodhon (evening)", "बोधन (संध्या)", "বোধন (সন্ধ্যা)"),
  nabapatrika: t3("Nabapatrika bath", "नवपत्रिका स्नान", "নবপত্রিকা স্নান"),
  anjali: t3("Pushpanjali", "पुष्पांजलि", "পুষ্পাঞ্জলি"),
  sandhi: t3("Sandhi puja", "संधि पूजा", "সন্ধিপূজা"),
  visarjan: t3("Dashami puja and visarjan", "दशमी पूजा और विसर्जन", "দশমীর পূজা ও বিসর্জন"),
  night: t3("Midnight puja (nishita)", "मध्यरात्रि पूजा (निशीथ)", "মধ্যরাতের পূজা (নিশীথ)"),
  evening: t3("Evening puja (pradosh)", "संध्या पूजा (प्रदोष)", "সন্ধ্যার পূজা (প্রদোষ)"),
  midday: t3("Midday puja", "मध्याह्न पूजा", "মধ্যাহ্নের পূজা"),
  lamps: t3("Fourteen lamps", "चौदह दीप", "চোদ্দো প্রদীপ"),
  phonta: t3("Phonta (tilak)", "तिलक का समय", "ফোঁটার সময়"),
  sunset: t3("Sunset", "सूर्यास्त", "সূর্যাস্ত"),
  arghyaEve: t3("Arghya to the setting sun", "डूबते सूर्य को अर्घ्य", "অস্তগামী সূর্যকে অর্ঘ্য"),
  arghyaDawn: t3("Arghya to the rising sun", "उगते सूर्य को अर्घ्य", "উদীয়মান সূর্যকে অর্ঘ্য"),
  vijay: t3("Vijay muhurat", "विजय मुहूर्त", "বিজয় মুহূর্ত"),
  sankranti: t3("The sun changes sign", "सूर्य का राशि परिवर्तन", "সূর্যের রাশি পরিবর্তন"),
} as const;
export type Rite = keyof typeof RITE;

export const TITHI: T3[] = [
  t3("Pratipada", "प्रतिपदा", "প্রতিপদ"), t3("Dwitiya", "द्वितीया", "দ্বিতীয়া"), t3("Tritiya", "तृतीया", "তৃতীয়া"), t3("Chaturthi", "चतुर्थी", "চতুর্থী"), t3("Panchami", "पंचमी", "পঞ্চমী"),
  t3("Shashthi", "षष्ठी", "ষষ্ঠী"), t3("Saptami", "सप्तमी", "সপ্তমী"), t3("Ashtami", "अष्टमी", "অষ্টমী"), t3("Navami", "नवमी", "নবমী"), t3("Dashami", "दशमी", "দশমী"),
  t3("Ekadashi", "एकादशी", "একাদশী"), t3("Dwadashi", "द्वादशी", "দ্বাদশী"), t3("Trayodashi", "त्रयोदशी", "ত্রয়োদশী"), t3("Chaturdashi", "चतुर्दशी", "চতুর্দশী"), t3("Purnima", "पूर्णिमा", "পূর্ণিমা"),
];
/** 1..15 in the bright half, 16..30 in the dark half. */
export const tithiName = (t: number): T3 => (t === 30 ? t3("Amavasya", "अमावस्या", "অমাবস্যা") : TITHI[(t - 1) % 15]);

/** [what, from, to?] as instants (ISO). */
export type When = [Rite, string, string?];
export type PujaDay = { id: string; d: string; t?: number; ts?: string; te?: string; w: When[] };
export type Puja = PujaDay & { e?: string; days?: PujaDay[]; also?: string };

/** Names. `kit` is the festival's kit; `v` says it has a full puja vidhi page. */
export const PUJA: Record<string, { name: T3; about: T3; kit?: string }> = {
  "makar-sankranti": { name: t3("Poush Sankranti (Makar Sankranti)", "मकर संक्रांति", "পৌষ সংক্রান্তি (মকর সংক্রান্তি)"), about: t3("The sun enters Capricorn. Ganga Sagar bath, pithe and til.", "सूर्य का मकर राशि में प्रवेश। गंगासागर स्नान, तिल और खिचड़ी।", "সূর্যের মকর রাশিতে প্রবেশ। গঙ্গাসাগর স্নান আর পিঠে-পুলি।"), kit: "makar-sankranti" },
  saraswati: { name: t3("Saraswati Puja", "सरस्वती पूजा (बसंत पंचमी)", "সরস্বতী পূজা"), about: t3("Basant Panchami. Pushpanjali and the first letters of children.", "बसंत पंचमी। पुष्पांजलि और बच्चों का विद्यारंभ।", "শ্রীপঞ্চমী। পুষ্পাঞ্জলি আর ছোটদের হাতেখড়ি।"), kit: "saraswati" },
  shivratri: { name: t3("Maha Shivratri", "महाशिवरात्रि", "মহাশিবরাত্রি"), about: t3("A night of fasting, abhishek and Shiva puja.", "व्रत, अभिषेक और शिव पूजा की रात।", "উপবাস, অভিষেক আর শিবপূজার রাত।"), kit: "maha-shivratri" },
  dol: { name: t3("Dol Purnima", "दोल पूर्णिमा", "দোলপূর্ণিমা"), about: t3("Radha and Krishna on the swing, abir and the birthday of Sri Chaitanya.", "राधा-कृष्ण का झूला, अबीर और श्री चैतन्य की जयंती।", "রাধাকৃষ্ণের দোলযাত্রা, আবির আর শ্রীচৈতন্যের জন্মতিথি।"), kit: "holika-dahan" },
  annapurna: { name: t3("Annapurna Puja", "अन्नपूर्णा पूजा", "অন্নপূর্ণা পূজা"), about: t3("The goddess who gives food, on the Ashtami of Chaitra.", "अन्न देने वाली देवी की पूजा, चैत्र की अष्टमी पर।", "চৈত্রের অষ্টমীতে অন্নদাত্রী দেবীর পূজা।"), kit: "annapurna" },
  "ram-navami": { name: t3("Ram Navami", "राम नवमी", "রামনবমী"), about: t3("Shri Ram was born at midday.", "श्री राम का जन्म मध्याह्न में हुआ।", "মধ্যাহ্নে শ্রীরামের জন্ম।"), kit: "ram-navami" },
  poila: { name: t3("Poila Baishakh", "पोइला बैशाख (बांग्ला नववर्ष)", "পয়লা বৈশাখ"), about: t3("Bengali New Year, with Lakshmi and Ganesh puja.", "बांग्ला नववर्ष, लक्ष्मी-गणेश पूजा के साथ।", "বাংলা নববর্ষ, লক্ষ্মী-গণেশের পূজা আর হালখাতা।"), kit: "poila-baishakh" },
  akshaya: { name: t3("Akshaya Tritiya", "अक्षय तृतीया", "অক্ষয় তৃতীয়া"), about: t3("A day for new beginnings and giving.", "नए आरंभ और दान का दिन।", "নতুন কাজ শুরু আর দানের দিন।"), kit: "akshaya-tritiya" },
  buddha: { name: t3("Buddha Purnima", "बुद्ध पूर्णिमा", "বুদ্ধপূর্ণিমা"), about: t3("The full moon of Vaishakh.", "वैशाख की पूर्णिमा।", "বৈশাখী পূর্ণিমা।") },
  phalaharini: { name: t3("Phalaharini Kali Puja", "फलहारिणी काली पूजा", "ফলহারিণী কালীপূজা"), about: t3("Maa Kali is offered the season’s fruit on the new-moon night of Jyaishtha.", "ज्येष्ठ अमावस्या की रात माँ काली को मौसमी फल का भोग।", "জ্যৈষ্ঠের অমাবস্যার রাতে মা কালীকে মরশুমি ফলের নৈবেদ্য।") },
  jamai: { name: t3("Jamai Shashthi", "जमाई षष्ठी", "জামাইষষ্ঠী"), about: t3("Maa Shashthi’s blessing for the son-in-law and the children.", "दामाद और बच्चों के लिए माँ षष्ठी का आशीर्वाद।", "জামাই ও সন্তানদের জন্য মা ষষ্ঠীর আশীর্বাদ।"), kit: "jamai-shashthi" },
  rath: { name: t3("Rath Yatra", "रथ यात्रा", "রথযাত্রা"), about: t3("Jagannath, Balabhadra and Subhadra ride to Gundicha.", "जगन्नाथ, बलभद्र और सुभद्रा का रथ गुंडिचा की ओर।", "জগন্নাথ, বলরাম ও সুভদ্রার গুণ্ডিচা যাত্রা।"), kit: "rath-yatra" },
  "guru-purnima": { name: t3("Guru Purnima", "गुरु पूर्णिमा", "গুরুপূর্ণিমা"), about: t3("The day of the guru and of Vyasa.", "गुरु और व्यासदेव का दिन।", "গুরু ও ব্যাসদেবের দিন।"), kit: "guru-purnima" },
  rakhi: { name: t3("Raksha Bandhan and Jhulan Purnima", "रक्षा बंधन", "রাখিবন্ধন ও ঝুলনপূর্ণিমা"), about: t3("Rakhi is tied on the full moon of Shravan.", "श्रावण पूर्णिमा पर राखी बाँधी जाती है।", "শ্রাবণী পূর্ণিমায় রাখি বাঁধা হয়।"), kit: "raksha-bandhan" },
  janmashtami: { name: t3("Janmashtami", "जन्माष्टमी", "জন্মাষ্টমী"), about: t3("Shri Krishna was born at midnight.", "श्री कृष्ण का जन्म मध्यरात्रि में हुआ।", "মধ্যরাতে শ্রীকৃষ্ণের জন্ম।"), kit: "janmashtami" },
  ganesh: { name: t3("Ganesh Chaturthi", "गणेश चतुर्थी", "গণেশ চতুর্থী"), about: t3("Shri Ganesh is brought home and worshipped at midday.", "श्री गणेश की स्थापना और मध्याह्न पूजा।", "শ্রীগণেশের প্রতিষ্ঠা ও মধ্যাহ্নের পূজা।"), kit: "ganesh-chaturthi" },
  vishwakarma: { name: t3("Vishwakarma Puja", "विश्वकर्मा पूजा", "বিশ্বকর্মা পূজা"), about: t3("Tools, machines and vehicles are worshipped.", "औज़ार, मशीन और वाहनों की पूजा।", "যন্ত্রপাতি, কারখানা ও গাড়ির পূজা, আর ঘুড়ি ওড়ানো।"), kit: "vishwakarma" },
  mahalaya: { name: t3("Mahalaya", "महालया", "মহালয়া"), about: t3("Pitru Paksha ends with tarpan for the ancestors, and Devi Paksha begins.", "पितरों के तर्पण के साथ पितृ पक्ष पूरा होता है और देवी पक्ष आरंभ होता है।", "পিতৃতর্পণে পিতৃপক্ষের শেষ, দেবীপক্ষের সূচনা।"), kit: "pitru-paksha-tarpan" },
  durga: { name: t3("Durga Puja", "दुर्गा पूजा", "দুর্গাপূজা"), about: t3("From the Bodhon of Shashthi to the visarjan of Dashami.", "षष्ठी के बोधन से दशमी के विसर्जन तक।", "ষষ্ঠীর বোধন থেকে দশমীর বিসর্জন।"), kit: "durga-puja" },
  shashthi: { name: t3("Maha Shashthi", "महाषष्ठी", "মহাষষ্ঠী"), about: t3("", "", "") },
  saptami: { name: t3("Maha Saptami", "महासप्तमी", "মহাসপ্তমী"), about: t3("", "", "") },
  ashtami: { name: t3("Maha Ashtami", "महाअष्टमी", "মহাষ্টমী"), about: t3("", "", "") },
  sandhi: { name: t3("Sandhi Puja", "संधि पूजा", "সন্ধিপূজা"), about: t3("", "", "") },
  navami: { name: t3("Maha Navami", "महानवमी", "মহানবমী"), about: t3("", "", "") },
  dashami: { name: t3("Bijoya Dashami", "विजया दशमी", "বিজয়া দশমী"), about: t3("", "", "") },
  dussehra: { name: t3("Dussehra (north and west India)", "दशहरा", "দশেরা (উত্তর ও পশ্চিম ভারত)"), about: t3("Shri Ram’s victory over Ravana.", "रावण पर श्री राम की विजय।", "রাবণের উপর শ্রীরামের বিজয়।"), kit: "vijayadashami" },
  kojagari: { name: t3("Kojagari Lakshmi Puja", "कोजागरी लक्ष्मी पूजा", "কোজাগরী লক্ষ্মীপূজা"), about: t3("“Who is awake?” Maa Lakshmi visits the homes that keep vigil on the full-moon night.", "“कौन जाग रहा है?” पूर्णिमा की रात माँ लक्ष्मी जागते घरों में आती हैं।", "“কে জেগে আছ?” পূর্ণিমার রাতে মা লক্ষ্মী জেগে থাকা ঘরে আসেন।"), kit: "kojagari-lakshmi" },
  dhanteras: { name: t3("Dhanteras", "धनतेरस", "ধনতেরস"), about: t3("Dhanvantari and Lakshmi puja, and a lamp for Yama.", "धन्वंतरि और लक्ष्मी पूजन, और यम दीप।", "ধন্বন্তরি ও লক্ষ্মীর পূজা, আর যমদীপ।"), kit: "dhanteras" },
  bhoot: { name: t3("Bhoot Chaturdashi", "नरक चतुर्दशी (छोटी दिवाली)", "ভূত চতুর্দশী"), about: t3("Fourteen lamps and fourteen greens for fourteen generations.", "चौदह पीढ़ियों के लिए दीप जलाए जाते हैं।", "চোদ্দো পুরুষের জন্য চোদ্দো প্রদীপ আর চোদ্দো শাক।") },
  kali: { name: t3("Kali Puja (Shyama Puja)", "काली पूजा", "কালীপূজা (শ্যামাপূজা)"), about: t3("Maa Kali is worshipped at midnight on the new moon of Kartik.", "कार्तिक अमावस्या की मध्यरात्रि में माँ काली की पूजा।", "কার্তিকী অমাবস্যার মধ্যরাতে মা কালীর পূজা।"), kit: "kali-puja" },
  diwali: { name: t3("Diwali Lakshmi Puja", "दीपावली लक्ष्मी पूजा", "দীপাবলির লক্ষ্মীপূজা"), about: t3("Lakshmi and Ganesh puja at dusk, and rows of lamps.", "प्रदोष काल में लक्ष्मी-गणेश पूजन और दीपमाला।", "সন্ধ্যায় লক্ষ্মী-গণেশের পূজা আর প্রদীপের সারি।"), kit: "diwali-lakshmi-ganesh" },
  bhai: { name: t3("Bhai Phonta (Bhai Dooj)", "भाई दूज", "ভাইফোঁটা"), about: t3("Sisters pray for their brothers’ long life.", "बहनें भाइयों की लंबी आयु की प्रार्थना करती हैं।", "বোনেরা ভাইয়ের দীর্ঘায়ু কামনা করেন।"), kit: "bhai-phonta" },
  chhath: { name: t3("Chhath Puja", "छठ पूजा", "ছট পূজা"), about: t3("Four days for the Sun and Chhathi Maiya, with arghya at sunset and sunrise.", "सूर्य देव और छठी मैया के चार दिन, संध्या और उषा अर्घ्य के साथ।", "সূর্যদেব ও ছট মাইয়ার চার দিন, সূর্যাস্ত ও সূর্যোদয়ে অর্ঘ্য।"), kit: "chhath" },
  nahay: { name: t3("Nahay Khay", "नहाय-खाय", "নহায়-খায়"), about: t3("", "", "") },
  kharna: { name: t3("Kharna", "खरना", "খরনা"), about: t3("", "", "") },
  sandhya: { name: t3("Sandhya Arghya", "संध्या अर्घ्य", "সন্ধ্যা অর্ঘ্য"), about: t3("", "", "") },
  usha: { name: t3("Usha Arghya", "उषा अर्घ्य", "ঊষা অর্ঘ্য"), about: t3("", "", "") },
  jagaddhatri: { name: t3("Jagaddhatri Puja", "जगद्धात्री पूजा", "জগদ্ধাত্রী পূজা"), about: t3("The mother who holds up the world, on the Navami of Kartik.", "जगत को धारण करने वाली माँ, कार्तिक की नवमी पर।", "কার্তিকের নবমীতে জগৎকে ধারণ করেন যে মা, তাঁর পূজা।") },
  ras: { name: t3("Ras Purnima (Kartik Purnima)", "रास पूर्णिमा (कार्तिक पूर्णिमा)", "রাসপূর্ণিমা"), about: t3("The Ras of Shri Krishna on the full moon of Kartik.", "कार्तिक पूर्णिमा पर श्री कृष्ण का रास।", "কার্তিকী পূর্ণিমায় শ্রীকৃষ্ণের রাসলীলা।") },
};

export type EkRow = Pick<Ekadashi, "name" | "paksha" | "tithiStart" | "tithiEnd"> & { d: string; ps: string; pe: string | null };
export type Timings = { year: number; city: string; ek: { smarta: EkRow[]; vaishnava: EkRow[] }; pujas: Puja[]; moon: MoonRow[] };
/** A full or new moon day, and when its tithi begins and ends. */
export type MoonRow = { k: "purnima" | "amavasya"; d: string; ts: string; te: string };

/** Words of the Purnima and Amavasya tab: the same as in the app. */
export const MOON = {
  tab: t3("Purnima, Amavasya", "पूर्णिमा, अमावस्या", "পূর্ণিমা, অমাবস্যা"),
  purnima: t3("Purnima", "पूर्णिमा", "পূর্ণিমা"),
  amavasya: t3("Amavasya", "अमावस्या", "অমাবস্যা"),
  aboutPurnima: t3("The full moon. A day for Satyanarayan puja, vrat, a holy bath and charity.", "पूर्ण चंद्र। सत्यनारायण पूजा, व्रत, पवित्र स्नान और दान का दिन।", "পূর্ণ চাঁদ। সত্যনারায়ণ পূজা, ব্রত, পুণ্যস্নান ও দানের দিন।"),
  aboutAmavasya: t3("The new moon. A day to remember the ancestors with tarpan, and for charity.", "नया चंद्र। तर्पण से पितरों का स्मरण और दान का दिन।", "নতুন চাঁদ। তর্পণে পিতৃপুরুষকে স্মরণ ও দানের দিন।"),
  next: t3("Next {m}", "अगली {m}", "পরের {m}"),
  all: t3("Purnima and Amavasya, {y}", "{y} की पूर्णिमा और अमावस्या", "{y} সালের পূর্ণিমা ও অমাবস্যা"),
  sub: t3("Begin and end times for {c}. Tap a day to open it.", "{c} के लिए शुरू और समाप्त होने का समय। खोलने के लिए टैप करें।", "{c}-র জন্য শুরু ও শেষের সময়। খুলতে ট্যাপ করুন।"),
  also: t3("Also on this tithi", "इसी तिथि पर", "এই তিথিতে"),
} as const;


const LOC: Record<Lang, string> = { en: "en-IN", hi: "hi-IN", bn: "bn-IN" };
export const TX: Record<Lang, Record<string, string>> = {
  en: {
    title: "Ekadashi and puja timings", sub: "When each fast and puja begins and ends, for your city.", tabE: "Ekadashi", tabP: "Pujas", year: "Year", city: "City", trad: "Tradition", smarta: "Smarta", vaishnava: "Vaishnava, ISKCON",
    nextE: "Next Ekadashi", nextP: "Next puja", today: "today", tomorrow: "tomorrow", inDays: "in {n} days", now: "going on now", allE: "All Ekadashis of {y}", allP: "Pujas and festivals of {y}", subE: "{n} fasts, with timings for {c}", subP: "Tap a puja to see its timings. Times are for {c}.",
    ek: "Ekadashi", ekTithi: "Ekadashi tithi", begins: "Begins", ends: "Ends", parana: "Parana (breaking the fast)", fast: "Fast", shukla: "Shukla paksha", krishna: "Krishna paksha", tithi: "tithi", from: "from {t}",
    remind: "Remind me", katha: "Katha and rules", vidhi: "Puja vidhi", more: "About the festival", also: "Some panjikas give {d}.", alsoDurga: "Dussehra is on {d} in most of India.", alsoKoj: "Outside Bengal many keep it on the night of {d}.",
    note: "Calculated from the sun and moon for the city you choose. Panjikas that follow the old Surya Siddhanta can differ by some hours, and sometimes by a day. For a puja at home or in a pandal, please follow your own panjika and priest.",
    link: "All timings of {y}", month: "This month", none: "No Ekadashi or puja this month.", cal: "See the calendar", sunrise: "Tithi at sunrise", close: "Close", fail: "Could not load the timings. Please check your connection and try again.", retry: "Try again", tb: "Tithi begins", te: "Tithi ends",
  },
  hi: {
    title: "एकादशी और पूजा का समय", sub: "हर व्रत और पूजा कब शुरू और कब समाप्त होगी, आपके शहर के अनुसार।", tabE: "एकादशी", tabP: "पूजाएँ", year: "वर्ष", city: "शहर", trad: "परंपरा", smarta: "स्मार्त", vaishnava: "वैष्णव, इस्कॉन",
    nextE: "अगली एकादशी", nextP: "अगली पूजा", today: "आज", tomorrow: "कल", inDays: "{n} दिन बाद", now: "अभी चल रही है", allE: "{y} की सभी एकादशी", allP: "{y} की पूजाएँ और पर्व", subE: "{n} व्रत, {c} के समय के अनुसार", subP: "समय देखने के लिए पूजा पर टैप करें। समय {c} का है।",
    ek: "एकादशी", ekTithi: "एकादशी तिथि", begins: "आरंभ", ends: "समाप्त", parana: "पारण (व्रत खोलने का समय)", fast: "व्रत", shukla: "शुक्ल पक्ष", krishna: "कृष्ण पक्ष", tithi: "तिथि", from: "{t} से",
    remind: "याद दिलाएँ", katha: "कथा और नियम", vidhi: "पूजा विधि", more: "पर्व के बारे में", also: "कुछ पंचांगों में तारीख {d} है।", alsoDurga: "भारत के अधिकतर भागों में दशहरा {d} को है।", alsoKoj: "बंगाल के बाहर कई लोग इसे {d} की रात मनाते हैं।",
    note: "समय आपके चुने हुए शहर के लिए सूर्य और चंद्रमा की गणना से निकाला गया है। सूर्य सिद्धांत वाले पंचांगों में कुछ घंटों का, और कभी-कभी एक दिन का अंतर हो सकता है। घर या पंडाल की पूजा के लिए अपने पंचांग और पुरोहित की बात मानें।",
    link: "{y} के सभी समय", month: "इस महीने", none: "इस महीने कोई एकादशी या पूजा नहीं है।", cal: "पंचांग देखें", sunrise: "सूर्योदय के समय तिथि", close: "बंद करें", fail: "समय लोड नहीं हो सका। इंटरनेट जाँचकर फिर कोशिश करें।", retry: "फिर कोशिश करें", tb: "तिथि आरंभ", te: "तिथि समाप्त",
  },
  bn: {
    title: "একাদশী ও পূজার সময়", sub: "কোন ব্রত আর পূজা কখন শুরু, কখন শেষ, আপনার শহরের সময় অনুযায়ী।", tabE: "একাদশী", tabP: "পূজা", year: "বছর", city: "শহর", trad: "পরম্পরা", smarta: "স্মার্ত", vaishnava: "বৈষ্ণব, ইসকন",
    nextE: "পরের একাদশী", nextP: "পরের পূজা", today: "আজ", tomorrow: "কাল", inDays: "{n} দিন বাকি", now: "এখন চলছে", allE: "{y} সালের সব একাদশী", allP: "{y} সালের পূজা ও উৎসব", subE: "{n}টি ব্রত, {c} শহরের সময় অনুযায়ী", subP: "সময় দেখতে পূজার উপর ট্যাপ করুন। সময় {c} শহরের।",
    ek: "একাদশী", ekTithi: "একাদশী তিথি", begins: "শুরু", ends: "শেষ", parana: "পারণ (ব্রত ভাঙার সময়)", fast: "ব্রত", shukla: "শুক্লপক্ষ", krishna: "কৃষ্ণপক্ষ", tithi: "তিথি", from: "{t} থেকে",
    remind: "মনে করিয়ে দিন", katha: "কথা ও নিয়ম", vidhi: "পূজাবিধি", more: "উৎসবের কথা", also: "কিছু পঞ্জিকায় তারিখটি {d}।", alsoDurga: "ভারতের বেশির ভাগ জায়গায় দশেরা {d}।", alsoKoj: "বাংলার বাইরে অনেকে {d} রাতে পূজা করেন।",
    note: "আপনার বেছে নেওয়া শহরের জন্য সূর্য ও চন্দ্রের গণনা থেকে এই সময় পাওয়া। সূর্যসিদ্ধান্ত মতের পঞ্জিকায় কয়েক ঘণ্টার, কখনও এক দিনের তফাত হতে পারে। বাড়ি বা মণ্ডপের পূজায় নিজের পঞ্জিকা ও পুরোহিতের কথা মেনে চলুন।",
    link: "{y} সালের সব সময়", month: "এই মাসে", none: "এই মাসে কোনো একাদশী বা পূজা নেই।", cal: "পঞ্জিকা দেখুন", sunrise: "সূর্যোদয়ের তিথি", close: "বন্ধ করুন", fail: "সময় দেখানো গেল না। ইন্টারনেট দেখে আবার চেষ্টা করুন।", retry: "আবার চেষ্টা করুন", tb: "তিথি শুরু", te: "তিথি শেষ",
  },
};
export const fillT = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ""));

/** "6 October", with the weekday or the year when asked. `d` is YYYY-MM-DD. */
export const dayText = (d: string, lang: Lang, o: Intl.DateTimeFormatOptions = { day: "numeric", month: "long" }) =>
  num(new Date(d + "T12:00:00Z").toLocaleDateString(LOC[lang], { timeZone: "UTC", ...o }), lang);
const PART: Record<"hi" | "bn", (h: number) => string> = {
  hi: (h) => (h < 4 ? "रात" : h < 12 ? "सुबह" : h < 16 ? "दोपहर" : h < 20 ? "शाम" : "रात"),
  bn: (h) => (h < 4 ? "রাত" : h < 6 ? "ভোর" : h < 12 ? "সকাল" : h < 16 ? "দুপুর" : h < 18 ? "বিকেল" : h < 20 ? "সন্ধ্যা" : "রাত"),
};
/** The hour and minute on the city's clock, to the nearest minute. */
export function clockOf(iso: string, tz: string) {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(new Date(Math.round(Date.parse(iso) / 60000) * 60000));
  const g = (t: string) => p.find((x) => x.type === t)!.value;
  return { day: `${g("year")}-${g("month")}-${g("day")}`, h: Number(g("hour")), m: g("minute") };
}
/** "6:03 AM", "सुबह ६:०३", "সকাল ৬:০৩". */
export function timeText(iso: string, tz: string, lang: Lang) {
  const { h, m } = clockOf(iso, tz), t = `${h % 12 || 12}:${m}`;
  return lang === "en" ? `${t} ${h < 12 ? "AM" : "PM"}` : `${PART[lang](h)} ${num(t, lang)}`;
}
export const stampText = (iso: string, tz: string, lang: Lang) => `${dayText(clockOf(iso, tz).day, lang)}, ${timeText(iso, tz, lang)}`;
export const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86400_000);
export const inDays = (from: string, to: string, lang: Lang) => {
  const n = daysBetween(from, to), t = TX[lang];
  return n < 0 ? t.now : n === 0 ? t.today : n === 1 ? t.tomorrow : fillT(t.inDays, { n: num(n, lang) });
};
export const ekName = (e: { name: T3 }, lang: Lang) => `${e.name[lang]} ${TX[lang].ek}`;
export const pujaName = (id: string, lang: Lang) => PUJA[id]?.name[lang] ?? id;
/** Every day that carries a name in the calendar: a puja's own day, or each day of Durga Puja and Chhath. */
export const pujaDays = (p: Puja): { d: string; id: string }[] => (p.days ? p.days.map(({ d, id }) => ({ d, id })) : [{ d: p.d, id: p.id }]);
export const alsoText = (p: Puja, lang: Lang) => (p.also ? fillT(TX[lang][p.id === "durga" ? "alsoDurga" : p.id === "kojagari" ? "alsoKoj" : "also"], { d: dayText(p.also, lang) }) : "");

/** Festivals without a step-by-step vidhi open on the festivals page instead. */
const NO_VIDHI = new Set(["poila", "rath", "guru-purnima", "durga", "dussehra"]);
export function pujaLink(p: { id: string; d: string }, lang: Lang, city: string): { href: string; vidhi: boolean } | null {
  const kit = PUJA[p.id]?.kit;
  if (!kit) return null;
  return NO_VIDHI.has(p.id) ? { href: `/${lang}/festivals?city=${city}&from=${p.d}&to=${p.d}`, vidhi: false } : { href: `/${lang}/vidhi/${kit}`, vidhi: true };
}

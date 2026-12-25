/** Search titles and descriptions for the index pages, in each page's own language (people search in Hindi and Bangla). */
import type { Lang } from "./i18n";

type Copy = { title: string; desc: string; image?: string };
export const SEO: Record<string, Record<Lang, Copy>> = {
  "/gita": {
    en: { title: "Bhagavad Gita — all 18 chapters, 700 verses with meaning", desc: "Read the Bhagavad Gita verse by verse: Sanskrit in Devanagari, Bengali and English letters, with simple meanings in English, Hindi and Bangla.", image: "/og/gita.jpg" },
    hi: { title: "श्रीमद्भगवद्गीता — 18 अध्याय, 700 श्लोक अर्थ सहित", desc: "भगवद्गीता का हर श्लोक संस्कृत में और सरल हिंदी अर्थ के साथ पढ़ें — देवनागरी, बांग्ला और रोमन लिपि में।", image: "/og/gita.jpg" },
    bn: { title: "শ্রীমদ্ভগবদ্গীতা — ১৮ অধ্যায়, ৭০০ শ্লোক বাংলা অর্থসহ", desc: "ভগবদ্গীতার প্রতিটি শ্লোক সংস্কৃতে ও সহজ বাংলা অর্থসহ পড়ুন — বাংলা, দেবনাগরী ও রোমান হরফে।", image: "/og/gita.jpg" },
  },
  "/ramayana": {
    en: { title: "Ramayana — Valmiki, Ramcharitmanas and Krittibas", desc: "Read the Ramayana: Valmiki's Sanskrit with Griffith's English, Dutt's prose, Tulsidas's Ramcharitmanas and the Bengali Krittibas — kanda by kanda.", image: "/og/ramayana.jpg" },
    hi: { title: "रामायण — वाल्मीकि रामायण, रामचरितमानस और कृत्तिवास", desc: "वाल्मीकि रामायण संस्कृत में, तुलसीदास का श्रीरामचरितमानस और कृत्तिवासी रामायण — काण्ड दर काण्ड पढ़ें।", image: "/og/ramayana.jpg" },
    bn: { title: "রামায়ণ — বাল্মীকি, রামচরিতমানস ও কৃত্তিবাসী রামায়ণ", desc: "বাল্মীকি রামায়ণ সংস্কৃতে, তুলসীদাসের রামচরিতমানস এবং কৃত্তিবাসী রামায়ণ — কাণ্ড ধরে ধরে পড়ুন।", image: "/og/ramayana.jpg" },
  },
  "/mahabharata": {
    en: { title: "Mahabharata — all 18 parvas, section by section", desc: "Read the complete Mahabharata in Ganguli's English, all 18 parvas from Adi to Svargarohana, with illustrations.", image: "/og/mahabharata.jpg" },
    hi: { title: "महाभारत — सभी 18 पर्व, अध्याय दर अध्याय", desc: "सम्पूर्ण महाभारत पढ़ें — आदि पर्व से स्वर्गारोहण पर्व तक सभी 18 पर्व, चित्रों के साथ।", image: "/og/mahabharata.jpg" },
    bn: { title: "মহাভারত — ১৮টি পর্ব, অধ্যায় ধরে ধরে", desc: "সম্পূর্ণ মহাভারত পড়ুন — আদিপর্ব থেকে স্বর্গারোহণ পর্ব পর্যন্ত ১৮টি পর্ব, ছবিসহ।", image: "/og/mahabharata.jpg" },
  },
  "/calendar": {
    en: { title: "Ekadashi, Purnima & Amavasya dates with parana time for your city", desc: "Exact Ekadashi, Purnima and Amavasya tithi start and end times and Ekadashi parana time, worked out for your city." },
    hi: { title: "एकादशी, पूर्णिमा और अमावस्या तिथि — आपके शहर का पारण समय", desc: "एकादशी, पूर्णिमा और अमावस्या की तिथि प्रारम्भ व समाप्ति का सही समय और एकादशी पारण समय, आपके शहर के अनुसार।" },
    bn: { title: "একাদশী, পূর্ণিমা ও অমাবস্যার তিথি — আপনার শহরের পারণের সময়", desc: "একাদশী, পূর্ণিমা ও অমাবস্যার তিথি শুরু ও শেষের সঠিক সময় এবং একাদশীর পারণের সময়, আপনার শহর অনুযায়ী।" },
  },
  "/festivals": {
    en: { title: "Hindu & Bengali festival calendar with puja kits", desc: "Every Hindu and Bengali festival for your city and dates: samagri, puja steps, mantra, bhog and dos and don'ts." },
    hi: { title: "हिंदू त्योहार कैलेंडर — पूजा सामग्री और विधि सहित", desc: "आपके शहर के अनुसार हर हिंदू त्योहार की तिथि, पूजा सामग्री, विधि, मंत्र और भोग।" },
    bn: { title: "হিন্দু ও বাঙালি উৎসবের ক্যালেন্ডার — পূজার উপকরণ ও বিধিসহ", desc: "আপনার শহর অনুযায়ী প্রতিটি হিন্দু ও বাঙালি উৎসবের তারিখ, পূজার উপকরণ, বিধি, মন্ত্র ও ভোগ।" },
  },
  "/vrat": {
    en: { title: "Vrat katha & vidhi — weekly, monthly and regional vratas with dates", desc: "Solah Somvar, Santoshi Mata, Lokkhi Brata, Pradosh, Sankashti, Jitiya and more: katha, vidhi, food, udyapan and next dates for your city." },
    hi: { title: "व्रत कथा और विधि — सोलह सोमवार, संतोषी माता, प्रदोष और अन्य", desc: "सोलह सोमवार, संतोषी माता, प्रदोष, संकष्टी, जितिया और अन्य व्रतों की कथा, विधि, भोजन, उद्यापन और आपके शहर की तिथियाँ।" },
    bn: { title: "ব্রতকথা ও বিধি — লক্ষ্মী ব্রত, নীলষষ্ঠী, প্রদোষ ও আরও", desc: "লক্ষ্মী ব্রত, নীলষষ্ঠী, ষোলো সোমবার, প্রদোষ, সংকষ্টী ও আরও ব্রতের কথা, বিধি, খাবার, উদ্যাপন ও আপনার শহরের তারিখ।" },
  },
  "/path": {
    en: { title: "Chalisa, aarti & stotra lyrics — Hanuman, Shiv, Durga, Krishna, Ganesh", desc: "Hanuman, Shiv, Durga, Krishna, Ganesh, Ram and Lakshmi Chalisa, Bajrang Baan and the best-loved aartis, in Devanagari, Bengali and English letters." },
    hi: { title: "चालीसा, आरती और स्तोत्र — हनुमान, शिव, दुर्गा, कृष्ण, गणेश", desc: "हनुमान, शिव, दुर्गा, कृष्ण, गणेश, राम और लक्ष्मी चालीसा, बजरंग बाण और प्रसिद्ध आरतियाँ — पूरे पाठ के साथ।" },
    bn: { title: "চালিসা, আরতি ও স্তোত্র — হনুমান, শিব, দুর্গা, কৃষ্ণ, গণেশ", desc: "হনুমান, শিব, দুর্গা, কৃষ্ণ, গণেশ, রাম ও লক্ষ্মী চালিসা, বজরং বাণ এবং জনপ্রিয় আরতি — বাংলা হরফেও।" },
  },
  "/chalisa": {
    en: { title: "Hanuman Chalisa with meaning", desc: "The full Hanuman Chalisa of Tulsidas with the meaning of every chaupai, in Devanagari, Bengali letters and English." },
    hi: { title: "हनुमान चालीसा अर्थ सहित", desc: "गोस्वामी तुलसीदास कृत सम्पूर्ण हनुमान चालीसा, हर चौपाई के सरल अर्थ के साथ।" },
    bn: { title: "হনুমান চালিসা বাংলা অর্থসহ", desc: "তুলসীদাসের সম্পূর্ণ হনুমান চালিসা, প্রতিটি চৌপাইয়ের বাংলা অর্থ ও বাংলা হরফে পাঠসহ।" },
  },
  "/katha": {
    en: { title: "Hindu history in pictures — stories of Prahlad, Dhruva and more", desc: "Picture stories from the Puranas, Ramayana and Mahabharata, told simply for children in English, Hindi and Bengali." },
    hi: { title: "सचित्र हिंदू इतिहास — प्रह्लाद, ध्रुव, बर्बरीक की कहानियाँ", desc: "पुराण, रामायण और महाभारत की चित्र-कथाएँ, बच्चों के लिए सरल हिंदी में।" },
    bn: { title: "সচিত্র হিন্দু ইতিহাস — প্রহ্লাদ, ধ্রুব, বর্বরীকের গল্প", desc: "পুরাণ, রামায়ণ ও মহাভারতের ছবির গল্প, ছোটদের জন্য সহজ বাংলায়।" },
  },
  "/vidhi": {
    en: { title: "Puja vidhi — step by step with samagri and mantra", desc: "How to do daily puja and festival pujas at home: samagri list, steps, mantras and timings." },
    hi: { title: "पूजा विधि — सामग्री और मंत्र सहित", desc: "घर पर दैनिक पूजा और त्योहारों की पूजा कैसे करें: सामग्री सूची, विधि, मंत्र और मुहूर्त।" },
    bn: { title: "পূজা বিধি — উপকরণ ও মন্ত্রসহ ধাপে ধাপে", desc: "বাড়িতে নিত্যপূজা ও উৎসবের পূজা কীভাবে করবেন: উপকরণের তালিকা, বিধি, মন্ত্র ও সময়।" },
  },
  "/bhajan": {
    en: { title: "Bhajans — Hanuman, Shiv, Krishna, Devi and aarti", desc: "Devotional bhajans and aartis for every day of the week." },
    hi: { title: "भजन — हनुमान, शिव, कृष्ण, देवी और आरती", desc: "सप्ताह के हर दिन के लिए भक्ति भजन और आरतियाँ।" },
    bn: { title: "ভজন — হনুমান, শিব, কৃষ্ণ, দেবী ও আরতি", desc: "সপ্তাহের প্রতিদিনের জন্য ভক্তিমূলক ভজন ও আরতি।" },
  },
  "/japa": {
    en: { title: "Japa counter — 108 bead mala online", desc: "A simple tap counter for japa: choose a mantra and count 108 repetitions to a mala." },
    hi: { title: "जाप काउंटर — 108 मनकों की माला", desc: "मंत्र जाप के लिए सरल गिनती: मंत्र चुनें और 108 की माला गिनें।" },
    bn: { title: "জপ কাউন্টার — ১০৮ দানার মালা", desc: "মন্ত্র জপের সহজ গণনা: মন্ত্র বেছে নিন আর ১০৮ বারের মালা গুনুন।" },
  },
  "/vastu": {
    en: { title: "Vastu Shastra for your home — room by room", desc: "Vastu guidance for the entrance, kitchen, bedroom, puja room and more, with simple remedies." },
    hi: { title: "वास्तु शास्त्र — घर के हर कमरे के लिए", desc: "मुख्य द्वार, रसोई, शयनकक्ष, पूजा घर और अन्य के लिए वास्तु सुझाव और सरल उपाय।" },
    bn: { title: "বাস্তুশাস্ত্র — বাড়ির প্রতিটি ঘরের জন্য", desc: "প্রধান দরজা, রান্নাঘর, শোবার ঘর, ঠাকুরঘর ও আরও জায়গার বাস্তু পরামর্শ ও সহজ প্রতিকার।" },
  },
  "/ask": {
    en: { title: "Shree AI — ask the scriptures", desc: "Ask any question about the Gita, Ramayana, Mahabharata or Chanakya Niti and get an answer with the verses it comes from." },
    hi: { title: "श्री AI — शास्त्रों से पूछें", desc: "गीता, रामायण, महाभारत या चाणक्य नीति के बारे में कोई भी प्रश्न पूछें और श्लोकों के प्रमाण के साथ उत्तर पाएँ।" },
    bn: { title: "শ্রী AI — শাস্ত্রকে জিজ্ঞেস করুন", desc: "গীতা, রামায়ণ, মহাভারত বা চাণক্য নীতি নিয়ে যেকোনো প্রশ্ন করুন আর শ্লোকের প্রমাণসহ উত্তর পান।" },
  },
  "/pariksha": {
    en: { title: "Gyan Pariksha — Sanatan Dharma quiz", desc: "Nine ranks from Jijnasu to Brahmarshi: test your knowledge of the Gita, Ramayana, Mahabharata, temples, festivals and Vedas." },
    hi: { title: "ज्ञान परीक्षा — सनातन धर्म क्विज़", desc: "जिज्ञासु से ब्रह्मर्षि तक नौ स्तर: गीता, रामायण, महाभारत, मंदिर, त्योहार और वेदों का ज्ञान परखें।" },
    bn: { title: "জ্ঞান পরীক্ষা — সনাতন ধর্ম কুইজ", desc: "জিজ্ঞাসু থেকে ব্রহ্মর্ষি পর্যন্ত নয়টি স্তর: গীতা, রামায়ণ, মহাভারত, মন্দির, উৎসব ও বেদের জ্ঞান যাচাই করুন।" },
  },
  "/shop": {
    en: { title: "Devotional PDF books", desc: "Devotional PDF books in English, Hindi, Bangla and Hinglish." },
    hi: { title: "भक्ति PDF पुस्तकें", desc: "हिंदी, अंग्रेज़ी, बांग्ला और हिंग्लिश में भक्ति PDF पुस्तकें।" },
    bn: { title: "ভক্তিমূলক PDF বই", desc: "বাংলা, হিন্দি, ইংরেজি ও হিংলিশে ভক্তিমূলক PDF বই।" },
  },
  "/membership": {
    en: { title: "Membership", desc: "Become a Bhakti-Stuti member for festival kits, puja mode, reminders and member PDFs." },
    hi: { title: "सदस्यता", desc: "त्योहार किट, पूजा मोड, रिमाइंडर और सदस्य PDF के लिए भक्ति-स्तुति के सदस्य बनें।" },
    bn: { title: "সদস্যপদ", desc: "উৎসবের কিট, পূজা মোড, রিমাইন্ডার ও সদস্যদের PDF-এর জন্য ভক্তি-স্তুতির সদস্য হন।" },
  },
  "/privacy": {
    en: { title: "Privacy Policy", desc: "How the Bhakti-Stuti website and Android app handle your data." },
    hi: { title: "गोपनीयता नीति", desc: "भक्ति-स्तुति वेबसाइट और Android ऐप आपके डेटा को कैसे संभालते हैं।" },
    bn: { title: "গোপনীয়তা নীতি", desc: "ভক্তি-স্তুতি ওয়েবসাইট আর Android অ্যাপ আপনার তথ্য কীভাবে রাখে।" },
  },
};

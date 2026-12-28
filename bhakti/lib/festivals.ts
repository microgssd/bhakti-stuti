/** Festival kits (members): date rule, samagri and simple puja steps. Text written for Bhakti-Stuti; mantras are traditional. */
import type { Lang } from "./i18n";
import type { Kaal } from "./festival-dates";

type T3 = Record<Lang, string>;
type L3 = Record<Lang, string[]>;
export type Festival = {
  slug: string; name: T3; deity: T3; tithi: number; month: number; kaal: Kaal;
  when: T3; note?: T3; samagri: L3; steps: L3; mantra: string; links: { href: string; label: T3 }[];
};

export const KAAL_NAME: Record<Kaal, T3> = {
  sunrise: { en: "Morning (after sunrise)", hi: "प्रातः (सूर्योदय के बाद)", bn: "সকাল (সূর্যোদয়ের পরে)" },
  pratah: { en: "Morning (first third of the day)", hi: "प्रातः (दिन का पहला तिहाई भाग)", bn: "সকাল (দিনের প্রথম তৃতীয়াংশ)" },
  madhyahna: { en: "Midday (madhyahna)", hi: "मध्याह्न", bn: "মধ্যাহ্ন" },
  pradosh: { en: "Evening (pradosh kaal)", hi: "प्रदोष काल (सायं)", bn: "প্রদোষকাল (সন্ধ্যা)" },
  nishita: { en: "Midnight (nishita kaal)", hi: "निशीथ काल (मध्यरात्रि)", bn: "নিশীথকাল (মধ্যরাত)" },
};

const basic = {
  en: ["Clean cloth (red or yellow) for the altar", "Picture or murti", "Diya with ghee or oil, and cotton wicks", "Incense (agarbatti)", "Fresh flowers and a small garland", "Kumkum, haldi, akshat (unbroken rice)", "Water in a kalash or lota", "Fruit and a sweet for naivedya"],
  hi: ["आसन हेतु स्वच्छ वस्त्र (लाल या पीला)", "चित्र या मूर्ति", "घी या तेल का दीपक और बत्ती", "धूप / अगरबत्ती", "ताज़े फूल और छोटी माला", "कुमकुम, हल्दी, अक्षत", "कलश या लोटे में जल", "नैवेद्य के लिए फल और मिठाई"],
  bn: ["আসনের জন্য পরিষ্কার কাপড় (লাল বা হলুদ)", "ছবি বা মূর্তি", "ঘি বা তেলের প্রদীপ ও সলতে", "ধূপ", "তাজা ফুল ও ছোট মালা", "কুমকুম, হলুদ, আতপ চাল", "ঘটে বা ঘটিতে জল", "নৈবেদ্যের জন্য ফল ও মিষ্টি"],
};
const plus = (extra: L3): L3 => ({ en: [...basic.en, ...extra.en], hi: [...basic.hi, ...extra.hi], bn: [...basic.bn, ...extra.bn] });

export const FESTIVALS: Festival[] = [
  {
    slug: "maha-shivratri", tithi: 29, month: 10, kaal: "nishita",
    name: { en: "Maha Shivratri", hi: "महाशिवरात्रि", bn: "মহাশিবরাত্রি" },
    deity: { en: "Lord Shiva", hi: "भगवान शिव", bn: "ভগবান শিব" },
    when: { en: "Phalguna Krishna Chaturdashi (Magha in the amanta calendar), worshipped through the night.", hi: "फाल्गुन कृष्ण चतुर्दशी (अमान्त में माघ), रात्रि भर पूजा।", bn: "ফাল্গুন কৃষ্ণ চতুর্দশী (অমান্ত মতে মাঘ), সারারাত পূজা।" },
    samagri: plus({ en: ["Bel (bilva) leaves, three-leaved", "Milk, curd, honey, ghee, sugar for abhishek", "Dhatura and white flowers", "Bhasma or chandan"], hi: ["बेलपत्र (तीन पत्तों वाले)", "अभिषेक हेतु दूध, दही, शहद, घी, शक्कर", "धतूरा और सफ़ेद फूल", "भस्म या चंदन"], bn: ["বেলপাতা (তিনপাতা)", "অভিষেকের জন্য দুধ, দই, মধু, ঘি, চিনি", "ধুতুরা ও সাদা ফুল", "ভস্ম বা চন্দন"] }),
    steps: {
      en: ["Bathe, wear clean clothes and take a sankalp for the vrat.", "Place the Shivling or picture facing east or north.", "Offer water, then milk, curd, honey, ghee and sugar one by one, and water again.", "Apply chandan, offer bel leaves, dhatura and flowers.", "Light the diya and incense; chant “Om Namah Shivaya” 108 times.", "Worship again in each part of the night if you can; the midnight puja is the main one.", "Do aarti and break the fast the next morning."],
      hi: ["स्नान कर स्वच्छ वस्त्र पहनें और व्रत का संकल्प लें।", "शिवलिंग या चित्र पूर्व या उत्तर की ओर रखें।", "जल, फिर दूध, दही, शहद, घी, शक्कर से क्रमशः और फिर जल से अभिषेक करें।", "चंदन लगाएँ, बेलपत्र, धतूरा और फूल अर्पित करें।", "दीप-धूप जलाएँ; “ॐ नमः शिवाय” 108 बार जपें।", "संभव हो तो रात्रि के हर प्रहर में पूजा करें; मध्यरात्रि की पूजा मुख्य है।", "आरती करें और अगली सुबह व्रत खोलें।"],
      bn: ["স্নান করে পরিষ্কার কাপড় পরুন ও ব্রতের সংকল্প নিন।", "শিবলিঙ্গ বা ছবি পূর্ব বা উত্তরমুখী রাখুন।", "জল, তারপর দুধ, দই, মধু, ঘি, চিনি একে একে, আবার জল দিয়ে অভিষেক করুন।", "চন্দন দিন, বেলপাতা, ধুতুরা ও ফুল নিবেদন করুন।", "প্রদীপ ও ধূপ জ্বালুন; “ওঁ নমঃ শিবায়” ১০৮ বার জপ করুন।", "সম্ভব হলে রাতের প্রতি প্রহরে পূজা করুন; মধ্যরাতের পূজাই প্রধান।", "আরতি করুন, পরদিন সকালে ব্রত ভাঙুন।"],
    },
    mantra: "ॐ नमः शिवाय",
    links: [{ href: "/japa", label: { en: "Japa counter", hi: "जप माला", bn: "জপমালা" } }],
  },
  {
    slug: "ram-navami", tithi: 9, month: 0, kaal: "madhyahna",
    name: { en: "Ram Navami", hi: "राम नवमी", bn: "রাম নবমী" },
    deity: { en: "Shri Ram", hi: "श्री राम", bn: "শ্রী রাম" },
    when: { en: "Chaitra Shukla Navami; Shri Ram was born at midday.", hi: "चैत्र शुक्ल नवमी; श्री राम का जन्म मध्याह्न में हुआ।", bn: "চৈত্র শুক্লা নবমী; শ্রীরামের জন্ম মধ্যাহ্নে।" },
    samagri: plus({ en: ["Tulsi leaves", "Panchamrit", "Small cradle or decorated seat for Ram Lalla", "Panjiri or kheer for prasad"], hi: ["तुलसी पत्र", "पंचामृत", "रामलला के लिए छोटा पालना या सजा आसन", "प्रसाद हेतु पंजीरी या खीर"], bn: ["তুলসীপাতা", "পঞ্চামৃত", "রামলালার জন্য ছোট দোলনা বা সাজানো আসন", "প্রসাদের জন্য পঞ্জিরি বা পায়েস"] }),
    steps: {
      en: ["Take a sankalp in the morning; keep a fast or a light satvik meal.", "Set up the picture of Shri Ram with Sita, Lakshman and Hanuman.", "At midday, bathe Ram Lalla with panchamrit and water, and dress the murti.", "Offer tulsi, flowers and prasad; light the diya.", "Read a section of the Ramayana (e.g. Bala Kanda birth chapter) or chant “Shri Ram Jai Ram Jai Jai Ram”.", "Do aarti and share prasad."],
      hi: ["प्रातः संकल्प लें; व्रत या हल्का सात्विक भोजन रखें।", "श्री राम, सीता, लक्ष्मण और हनुमान का चित्र स्थापित करें।", "मध्याह्न में रामलला को पंचामृत व जल से स्नान कराएँ और वस्त्र पहनाएँ।", "तुलसी, फूल और प्रसाद अर्पित करें; दीप जलाएँ।", "रामायण का पाठ (जैसे बालकाण्ड का जन्म प्रसंग) करें या “श्री राम जय राम जय जय राम” जपें।", "आरती करें और प्रसाद बाँटें।"],
      bn: ["সকালে সংকল্প নিন; উপবাস বা হালকা সাত্ত্বিক আহার।", "শ্রীরাম, সীতা, লক্ষ্মণ ও হনুমানের ছবি স্থাপন করুন।", "মধ্যাহ্নে রামলালাকে পঞ্চামৃত ও জলে স্নান করিয়ে বস্ত্র পরান।", "তুলসী, ফুল ও প্রসাদ নিবেদন করুন; প্রদীপ জ্বালুন।", "রামায়ণ পাঠ (যেমন আদিকাণ্ডের জন্মকথা) বা “শ্রী রাম জয় রাম জয় জয় রাম” জপ করুন।", "আরতি করে প্রসাদ বিতরণ করুন।"],
    },
    mantra: "श्री राम जय राम जय जय राम",
    links: [{ href: "/ramayana", label: { en: "Ramayana", hi: "रामायण", bn: "রামায়ণ" } }],
  },
  {
    slug: "hanuman-jayanti", tithi: 15, month: 0, kaal: "sunrise",
    name: { en: "Hanuman Jayanti", hi: "हनुमान जयंती", bn: "হনুমান জয়ন্তী" },
    deity: { en: "Shri Hanuman", hi: "श्री हनुमान", bn: "শ্রী হনুমান" },
    when: { en: "Chaitra Purnima (as observed in most of North India; some regions keep other dates).", hi: "चैत्र पूर्णिमा (उत्तर भारत की प्रचलित परंपरा; कुछ क्षेत्रों में अन्य तिथियाँ)।", bn: "চৈত্র পূর্ণিমা (উত্তর ভারতের প্রচলিত মত; কিছু অঞ্চলে অন্য তারিখ)।" },
    note: { en: "In parts of South India Hanuman Jayanti falls in Margashirsha or Vaishakha; follow your family custom.", hi: "दक्षिण भारत के कुछ भागों में हनुमान जयंती मार्गशीर्ष या वैशाख में मनाई जाती है; अपनी पारिवारिक परंपरा मानें।", bn: "দক্ষিণ ভারতের কিছু অংশে হনুমান জয়ন্তী অগ্রহায়ণ বা বৈশাখে পালিত হয়; পারিবারিক প্রথা মানুন।" },
    samagri: plus({ en: ["Sindoor mixed with jasmine oil (chola)", "Red flowers", "Boondi ladoo or gud-chana"], hi: ["चमेली के तेल में सिंदूर (चोला)", "लाल फूल", "बूंदी के लड्डू या गुड़-चना"], bn: ["জুঁই তেলে সিঁদুর (চোলা)", "লাল ফুল", "বোঁদের লাড্ডু বা গুড়-ছোলা"] }),
    steps: {
      en: ["Bathe early and take a sankalp.", "Place Hanumanji's picture facing south or east.", "Offer sindoor, red flowers and the diya.", "Recite the Hanuman Chalisa (11 times if you can) or Sundarkand.", "Offer ladoo or gud-chana, do aarti and share prasad."],
      hi: ["प्रातः स्नान कर संकल्प लें।", "हनुमानजी का चित्र दक्षिण या पूर्व मुख रखें।", "सिंदूर, लाल फूल और दीप अर्पित करें।", "हनुमान चालीसा (संभव हो तो 11 बार) या सुन्दरकाण्ड का पाठ करें।", "लड्डू या गुड़-चना का भोग लगाकर आरती करें और प्रसाद बाँटें।"],
      bn: ["ভোরে স্নান করে সংকল্প নিন।", "হনুমানজির ছবি দক্ষিণ বা পূর্বমুখী রাখুন।", "সিঁদুর, লাল ফুল ও প্রদীপ নিবেদন করুন।", "হনুমান চালিশা (সম্ভব হলে ১১ বার) বা সুন্দরকাণ্ড পাঠ করুন।", "লাড্ডু বা গুড়-ছোলা ভোগ দিয়ে আরতি করুন ও প্রসাদ দিন।"],
    },
    mantra: "ॐ हं हनुमते नमः",
    links: [{ href: "/chalisa", label: { en: "Hanuman Chalisa", hi: "हनुमान चालीसा", bn: "হনুমান চালিশা" } }, { href: "/ramayana/sundara/manas/1", label: { en: "Sundarkand", hi: "सुन्दरकाण्ड", bn: "সুন্দরকাণ্ড" } }],
  },
  {
    slug: "janmashtami", tithi: 23, month: 4, kaal: "nishita",
    name: { en: "Krishna Janmashtami", hi: "श्रीकृष्ण जन्माष्टमी", bn: "শ্রীকৃষ্ণ জন্মাষ্টমী" },
    deity: { en: "Shri Krishna", hi: "श्रीकृष्ण", bn: "শ্রীকৃষ্ণ" },
    when: { en: "Bhadrapada Krishna Ashtami (Shravana in the amanta calendar); the birth is celebrated at midnight.", hi: "भाद्रपद कृष्ण अष्टमी (अमान्त में श्रावण); मध्यरात्रि में जन्मोत्सव।", bn: "ভাদ্র কৃষ্ণা অষ্টমী (অমান্ত মতে শ্রাবণ); মধ্যরাতে জন্মোৎসব।" },
    note: { en: "This is the Smarta date. Vaishnava/ISKCON devotees often keep the next day; check your temple.", hi: "यह स्मार्त तिथि है। वैष्णव/इस्कॉन भक्त प्रायः अगले दिन मनाते हैं; अपने मंदिर से पुष्टि करें।", bn: "এটি স্মার্ত তারিখ। বৈষ্ণব/ইসকন ভক্তরা প্রায়ই পরের দিন পালন করেন; মন্দিরে জেনে নিন।" },
    samagri: plus({ en: ["Small cradle (jhula) for Laddu Gopal", "Panchamrit", "Makhan-mishri, tulsi", "New clothes or flute for the murti"], hi: ["लड्डू गोपाल के लिए झूला", "पंचामृत", "माखन-मिश्री, तुलसी", "मूर्ति के लिए नए वस्त्र या बाँसुरी"], bn: ["লাড্ডু গোপালের দোলনা", "পঞ্চামৃত", "মাখন-মিছরি, তুলসী", "মূর্তির জন্য নতুন বস্ত্র বা বাঁশি"] }),
    steps: {
      en: ["Keep the fast through the day as your health allows (phalahar is fine).", "Decorate the altar and jhula in the evening.", "At midnight, bathe Laddu Gopal with panchamrit, then water.", "Dress him, offer tulsi, makhan-mishri and flowers, and rock the jhula.", "Sing bhajans, read Gita chapter 10 or 11, and do aarti.", "Break the fast after the midnight puja or next morning, as your tradition says."],
      hi: ["स्वास्थ्य के अनुसार दिनभर व्रत रखें (फलाहार ठीक है)।", "शाम को पूजा स्थल और झूला सजाएँ।", "मध्यरात्रि में लड्डू गोपाल को पंचामृत और जल से स्नान कराएँ।", "वस्त्र पहनाकर तुलसी, माखन-मिश्री और फूल अर्पित करें, झूला झुलाएँ।", "भजन गाएँ, गीता का अध्याय 10 या 11 पढ़ें और आरती करें।", "अपनी परंपरा अनुसार मध्यरात्रि पूजा के बाद या अगली सुबह व्रत खोलें।"],
      bn: ["স্বাস্থ্য অনুযায়ী সারাদিন উপবাস (ফলাহার চলবে)।", "সন্ধ্যায় পূজাস্থান ও দোলনা সাজান।", "মধ্যরাতে লাড্ডু গোপালকে পঞ্চামৃত ও জলে স্নান করান।", "বস্ত্র পরিয়ে তুলসী, মাখন-মিছরি ও ফুল দিন, দোলনা দোলান।", "ভজন গান, গীতার ১০ বা ১১ অধ্যায় পড়ুন, আরতি করুন।", "নিজের প্রথা অনুযায়ী মধ্যরাতের পূজার পরে বা পরদিন সকালে ব্রত ভাঙুন।"],
    },
    mantra: "ॐ नमो भगवते वासुदेवाय",
    links: [{ href: "/gita/10", label: { en: "Gita chapter 10", hi: "गीता अध्याय 10", bn: "গীতা অধ্যায় ১০" } }, { href: "/bhajan", label: { en: "Bhajans", hi: "भजन", bn: "ভজন" } }],
  },
  {
    slug: "ganesh-chaturthi", tithi: 4, month: 5, kaal: "madhyahna",
    name: { en: "Ganesh Chaturthi", hi: "गणेश चतुर्थी", bn: "গণেশ চতুর্থী" },
    deity: { en: "Shri Ganesh", hi: "श्री गणेश", bn: "শ্রী গণেশ" },
    when: { en: "Bhadrapada Shukla Chaturthi; Ganesh puja is done at midday.", hi: "भाद्रपद शुक्ल चतुर्थी; गणेश पूजा मध्याह्न में।", bn: "ভাদ্র শুক্লা চতুর্থী; গণেশপূজা মধ্যাহ্নে।" },
    note: { en: "Traditionally one avoids looking at the moon on this night.", hi: "परंपरा अनुसार इस रात चंद्र-दर्शन से बचा जाता है।", bn: "প্রথা অনুযায়ী এই রাতে চাঁদ দেখা এড়ানো হয়।" },
    samagri: plus({ en: ["Durva grass (21 blades)", "Modak or ladoo (21 if you can)", "Red flowers, red chandan"], hi: ["दूर्वा (21 दल)", "मोदक या लड्डू (संभव हो तो 21)", "लाल फूल, लाल चंदन"], bn: ["দূর্বা (২১টি)", "মোদক বা লাড্ডু (সম্ভব হলে ২১টি)", "লাল ফুল, রক্তচন্দন"] }),
    steps: {
      en: ["Clean the place and set up the murti on a raised seat.", "Invite Ganeshji (avahan) with folded hands and the mantra.", "Offer water, chandan, red flowers and durva.", "Offer modak and fruit; light the diya and incense.", "Chant “Om Gam Ganapataye Namah” 108 times and do aarti.", "If you keep the murti for some days, do puja morning and evening, then immerse it respectfully (a bucket at home is fine)."],
      hi: ["स्थान स्वच्छ कर ऊँचे आसन पर मूर्ति स्थापित करें।", "हाथ जोड़कर मंत्र सहित गणेशजी का आवाहन करें।", "जल, चंदन, लाल फूल और दूर्वा अर्पित करें।", "मोदक और फल का भोग लगाएँ; दीप-धूप जलाएँ।", "“ॐ गं गणपतये नमः” 108 बार जपें और आरती करें।", "कुछ दिन मूर्ति रखें तो सुबह-शाम पूजा करें, फिर सम्मानपूर्वक विसर्जन करें (घर पर बाल्टी में भी कर सकते हैं)।"],
      bn: ["জায়গা পরিষ্কার করে উঁচু আসনে মূর্তি স্থাপন করুন।", "হাতজোড় করে মন্ত্রসহ গণেশজির আবাহন করুন।", "জল, চন্দন, লাল ফুল ও দূর্বা নিবেদন করুন।", "মোদক ও ফল ভোগ দিন; প্রদীপ-ধূপ জ্বালুন।", "“ওঁ গং গণপতয়ে নমঃ” ১০৮ বার জপ করে আরতি করুন।", "কয়েকদিন রাখলে সকাল-সন্ধ্যা পূজা করুন, তারপর সসম্মানে বিসর্জন দিন (বাড়িতে বালতিতেও হয়)।"],
    },
    mantra: "ॐ गं गणपतये नमः",
    links: [{ href: "/japa", label: { en: "Japa counter", hi: "जप माला", bn: "জপমালা" } }],
  },
  {
    slug: "sharad-navratri", tithi: 1, month: 6, kaal: "sunrise",
    name: { en: "Sharad Navratri · Ghatasthapana", hi: "शारदीय नवरात्रि · घटस्थापना", bn: "শারদীয় নবরাত্রি · ঘটস্থাপন" },
    deity: { en: "Maa Durga", hi: "माँ दुर्गा", bn: "মা দুর্গা" },
    when: { en: "Ashvin Shukla Pratipada; the kalash is set up in the morning.", hi: "आश्विन शुक्ल प्रतिपदा; प्रातः कलश स्थापना।", bn: "আশ্বিন শুক্লা প্রতিপদ; সকালে ঘটস্থাপন।" },
    note: { en: "Bengal's Durga Puja follows its own calendar (Shashthi to Dashami); this kit is for the nine-day Navratri at home.", hi: "बंगाल की दुर्गा पूजा (षष्ठी से दशमी) की अपनी तिथियाँ हैं; यह किट घर पर नौ दिन की नवरात्रि के लिए है।", bn: "বাংলার দুর্গাপূজা (ষষ্ঠী থেকে দশমী) নিজের তিথিতে হয়; এই কিট বাড়িতে নয় দিনের নবরাত্রির জন্য।" },
    samagri: plus({ en: ["Clay pot with soil and barley (jau) seeds", "Copper or brass kalash, mango leaves, coconut with red cloth", "Red chunri for the Devi", "Akhand jyoti diya (optional)"], hi: ["मिट्टी का पात्र, मिट्टी और जौ", "ताँबे/पीतल का कलश, आम के पत्ते, लाल कपड़े में नारियल", "देवी के लिए लाल चुनरी", "अखंड ज्योति दीपक (वैकल्पिक)"], bn: ["মাটির পাত্রে মাটি ও যব", "তামা/পিতলের ঘট, আমপাতা, লাল কাপড়ে নারকেল", "দেবীর জন্য লাল চুনরি", "অখণ্ড প্রদীপ (ঐচ্ছিক)"] }),
    steps: {
      en: ["In the morning, sow barley in the clay pot.", "Fill the kalash with water, add a coin and akshat, place mango leaves and the coconut on top.", "Set the kalash on the pot and invite the Devi; offer chunri, kumkum and flowers.", "Light the diya (keep the akhand jyoti burning if you have taken that vow).", "Each day, worship the form of Durga for that day and read or recite a hymn to the Devi.", "On Ashtami or Navami, honour young girls (kanya puja) if that is your family custom."],
      hi: ["प्रातः मिट्टी के पात्र में जौ बोएँ।", "कलश में जल, सिक्का और अक्षत डालें, ऊपर आम के पत्ते और नारियल रखें।", "कलश को पात्र पर रखकर देवी का आवाहन करें; चुनरी, कुमकुम और फूल अर्पित करें।", "दीप जलाएँ (अखंड ज्योति का संकल्प हो तो उसे जलता रखें)।", "प्रतिदिन उस दिन के देवी स्वरूप की पूजा करें और देवी स्तुति पढ़ें।", "पारिवारिक परंपरा हो तो अष्टमी या नवमी को कन्या पूजन करें।"],
      bn: ["সকালে মাটির পাত্রে যব বুনুন।", "ঘটে জল, মুদ্রা ও আতপ চাল দিয়ে উপরে আমপাতা ও নারকেল রাখুন।", "ঘট পাত্রের উপর বসিয়ে দেবীর আবাহন করুন; চুনরি, কুমকুম ও ফুল দিন।", "প্রদীপ জ্বালুন (অখণ্ড প্রদীপের সংকল্প থাকলে জ্বালিয়ে রাখুন)।", "প্রতিদিন সেদিনের দেবীরূপের পূজা করুন ও দেবীস্তুতি পাঠ করুন।", "পারিবারিক প্রথা থাকলে অষ্টমী বা নবমীতে কুমারী পূজা করুন।"],
    },
    mantra: "ॐ दुं दुर्गायै नमः",
    links: [{ href: "/bhajan", label: { en: "Devi bhajans", hi: "देवी भजन", bn: "দেবীর ভজন" } }],
  },
  {
    slug: "diwali-lakshmi-puja", tithi: 30, month: 6, kaal: "pradosh",
    name: { en: "Diwali · Lakshmi Puja", hi: "दीपावली · लक्ष्मी पूजा", bn: "দীপাবলি · লক্ষ্মী পূজা" },
    deity: { en: "Maa Lakshmi and Shri Ganesh", hi: "माँ लक्ष्मी और श्री गणेश", bn: "মা লক্ষ্মী ও শ্রী গণেশ" },
    when: { en: "Kartika Amavasya (Ashvin in the amanta calendar); puja in the evening (pradosh kaal).", hi: "कार्तिक अमावस्या (अमान्त में आश्विन); पूजा प्रदोष काल में।", bn: "কার্তিক অমাবস্যা (অমান্ত মতে আশ্বিন); পূজা প্রদোষকালে।" },
    note: { en: "In Bengal, Kali Puja is done on the same night at midnight.", hi: "बंगाल में इसी रात मध्यरात्रि में काली पूजा होती है।", bn: "বাংলায় এই রাতেই মধ্যরাতে কালীপূজা হয়।" },
    samagri: plus({ en: ["Many small diyas for the home", "Kheel-batashe, sweets", "Lotus or red flowers", "Coins, account books or the cash box to be blessed", "Rangoli colours"], hi: ["घर के लिए बहुत से दीये", "खील-बताशे, मिठाई", "कमल या लाल फूल", "पूजन हेतु सिक्के, बहीखाता या तिजोरी", "रंगोली के रंग"], bn: ["ঘরের জন্য অনেক প্রদীপ", "খই-বাতাসা, মিষ্টি", "পদ্ম বা লাল ফুল", "পূজার জন্য মুদ্রা, হিসাবের খাতা বা ক্যাশবাক্স", "আলপনা/রঙ্গোলির রং"] }),
    steps: {
      en: ["Clean the house, make rangoli at the door and light diyas at dusk.", "Place Lakshmi and Ganesh on a red cloth, Ganesh to Lakshmi's left.", "Worship Ganesh first, then Lakshmi with kumkum, flowers and coins.", "Offer kheel-batashe and sweets; light the main diya and incense.", "Chant “Om Shreem Mahalakshmyai Namah” and do aarti together as a family.", "Keep a diya burning through the night if you can."],
      hi: ["घर साफ़ करें, द्वार पर रंगोली बनाएँ और संध्या में दीये जलाएँ।", "लाल वस्त्र पर लक्ष्मी और गणेश स्थापित करें, गणेश लक्ष्मी के बाईं ओर।", "पहले गणेश, फिर कुमकुम, फूल और सिक्कों से लक्ष्मी की पूजा करें।", "खील-बताशे और मिठाई का भोग लगाएँ; मुख्य दीपक और धूप जलाएँ।", "“ॐ श्रीं महालक्ष्म्यै नमः” जपें और परिवार सहित आरती करें।", "संभव हो तो रात भर एक दीपक जलता रखें।"],
      bn: ["ঘর পরিষ্কার করে দরজায় আলপনা দিন, সন্ধ্যায় প্রদীপ জ্বালুন।", "লাল কাপড়ে লক্ষ্মী ও গণেশ রাখুন, গণেশ লক্ষ্মীর বাঁদিকে।", "আগে গণেশ, তারপর কুমকুম, ফুল ও মুদ্রায় লক্ষ্মীপূজা করুন।", "খই-বাতাসা ও মিষ্টি ভোগ দিন; প্রধান প্রদীপ ও ধূপ জ্বালুন।", "“ওঁ শ্রীং মহালক্ষ্ম্যৈ নমঃ” জপ করে সপরিবারে আরতি করুন।", "সম্ভব হলে সারারাত একটি প্রদীপ জ্বালিয়ে রাখুন।"],
    },
    mantra: "ॐ श्रीं महालक्ष्म्यै नमः",
    links: [{ href: "/calendar", label: { en: "Calendar", hi: "पंचांग", bn: "পঞ্জিকা" } }],
  },
];

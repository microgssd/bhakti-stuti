/**
 * Sankalp vrats: kathas retold in our own words for Bhakti-Stuti, simple vidhi, udyapan and pro tips, in EN/HI/BN.
 * Mantras are traditional. Counts follow common practice; the member chooses one at the sankalp.
 */
import type { Lang } from "./i18n";

type T3 = Record<Lang, string>;
type L3 = Record<Lang, string[]>;
export type VratKind = { type: "weekly"; weekday: number } | { type: "ekadashi" } | { type: "sawan" };
export type Vrat = {
  slug: VratSlug; kind: VratKind; counts: number[]; defaultCount: number; skipOk: boolean;
  name: T3; deity: T3; day: T3; about: T3; katha: L3; steps: L3; food: T3; udyapan: L3; tips: L3; mantra: string;
};
export const VRAT_SLUGS = ["solah-somvar", "santoshi-mata", "vaibhav-lakshmi", "mangalvar", "brihaspativar", "ekadashi", "sawan-somvar"] as const;
export type VratSlug = (typeof VRAT_SLUGS)[number];
export const isVrat = (s: unknown): s is VratSlug => typeof s === "string" && (VRAT_SLUGS as readonly string[]).includes(s);

/** Tips that apply to every sankalp. */
export const COMMON_TIPS: L3 = {
  en: [
    "Decide the count and your wish once, at the sankalp, and write it down here — the number is not changed midway.",
    "Keep the same time each week if you can; a fixed time turns the vrat into a habit.",
    "Fasting is a tool, not a test. If you are pregnant, unwell, diabetic, on medication or elderly, keep a light phalahar or simply do the puja and katha — and ask your doctor.",
    "Turn on email reminders in My practice so the evening before each vrat day you get a nudge.",
  ],
  hi: [
    "संख्या और मनोकामना संकल्प के समय एक बार तय करें और यहाँ लिख लें — बीच में संख्या नहीं बदली जाती।",
    "संभव हो तो हर सप्ताह एक ही समय रखें; तय समय से व्रत आदत बन जाता है।",
    "उपवास साधन है, परीक्षा नहीं। गर्भावस्था, बीमारी, मधुमेह, दवाइयों या वृद्धावस्था में हल्का फलाहार करें या केवल पूजा-कथा करें — और डॉक्टर से पूछें।",
    "मेरी साधना में ईमेल स्मरण चालू करें, ताकि हर व्रत से एक शाम पहले याद दिलाया जाए।",
  ],
  bn: [
    "সংখ্যা ও মনস্কামনা সংকল্পের সময় একবারই ঠিক করুন এবং এখানে লিখে রাখুন — মাঝপথে সংখ্যা বদলানো হয় না।",
    "সম্ভব হলে প্রতি সপ্তাহে একই সময় রাখুন; নির্দিষ্ট সময়ে ব্রত অভ্যাসে পরিণত হয়।",
    "উপবাস একটি সাধন, পরীক্ষা নয়। গর্ভাবস্থা, অসুস্থতা, ডায়াবেটিস, ওষুধ বা বার্ধক্যে হালকা ফলাহার করুন বা শুধু পূজা ও কথা পাঠ করুন — এবং চিকিৎসকের পরামর্শ নিন।",
    "আমার সাধনা-তে ইমেল স্মরণ চালু করুন, যাতে প্রতিটি ব্রতের আগের সন্ধ্যায় মনে করিয়ে দেওয়া হয়।",
  ],
};

export const VRATS: Record<VratSlug, Vrat> = {
  "solah-somvar": {
    slug: "solah-somvar", kind: { type: "weekly", weekday: 1 }, counts: [16], defaultCount: 16, skipOk: true,
    name: { en: "Solah Somvar Vrat", hi: "सोलह सोमवार व्रत", bn: "ষোল সোমবার ব্রত" },
    deity: { en: "Lord Shiva and Mata Parvati", hi: "भगवान शिव और माता पार्वती", bn: "ভগবান শিব ও মা পার্বতী" },
    day: { en: "16 Mondays", hi: "16 सोमवार", bn: "১৬টি সোমবার" },
    about: {
      en: "Sixteen Mondays kept for Shiva and Parvati — for a good marriage, harmony at home and the fulfilment of a sincere wish.",
      hi: "शिव-पार्वती के लिए सोलह सोमवार — अच्छे विवाह, घर में सौहार्द और सच्ची मनोकामना की पूर्ति के लिए।",
      bn: "শিব-পার্বতীর জন্য ষোলটি সোমবার — ভালো বিবাহ, সংসারে শান্তি ও আন্তরিক মনস্কামনা পূরণের জন্য।",
    },
    katha: {
      en: [
        "Once Shiva and Parvati, travelling the earth, rested in a temple in the city of Amarpur. To pass the time they played chaupar. Parvati asked the temple priest who would win; without thinking he said, “Mahadev.” Parvati won, and, displeased at his careless answer, cursed him with a painful illness.",
        "Some time later apsaras from the heavens passed by and found the priest suffering. They told him of the vrat of sixteen Mondays: bathe, worship Shiva with bel leaves, listen to this katha, eat once in the day, and on the seventeenth Monday complete it with an offering shared with all. The priest kept the vrat with a full heart and was healed.",
        "When Parvati saw him well again, she asked how. Hearing of the vrat, she kept it herself to bring her son Kartikeya home — and he returned. Kartikeya kept it for a friend he missed, the friend kept it and found a good marriage, and so the vrat travelled from heart to heart. Whoever keeps it with devotion, the katha says, does not go unanswered by Shiva.",
      ],
      hi: [
        "एक बार पृथ्वी भ्रमण करते हुए शिव-पार्वती अमरपुर नगर के एक मंदिर में ठहरे। समय बिताने के लिए उन्होंने चौपड़ खेली। पार्वती ने पुजारी से पूछा कि कौन जीतेगा; बिना सोचे उसने कहा, “महादेव।” जीत पार्वती की हुई और उसके असावधान उत्तर से अप्रसन्न होकर उन्होंने उसे रोगी होने का शाप दे दिया।",
        "कुछ समय बाद स्वर्ग की अप्सराएँ वहाँ से निकलीं और पुजारी को कष्ट में देखा। उन्होंने सोलह सोमवार का व्रत बताया: स्नान करके बेलपत्र से शिव पूजन, यह कथा सुनना, दिन में एक बार भोजन, और सत्रहवें सोमवार को सबके साथ प्रसाद बाँटकर व्रत पूरा करना। पुजारी ने पूरे मन से व्रत किया और स्वस्थ हो गया।",
        "पार्वती ने उसे स्वस्थ देखकर कारण पूछा। व्रत की बात सुनकर उन्होंने पुत्र कार्तिकेय को घर बुलाने के लिए यही व्रत किया — और वे लौट आए। कार्तिकेय ने बिछड़े मित्र के लिए किया, मित्र ने किया तो उसे अच्छा विवाह मिला — और इस प्रकार यह व्रत मन से मन तक पहुँचा। कथा कहती है, श्रद्धा से करने वाले की प्रार्थना शिव अनसुनी नहीं करते।",
      ],
      bn: [
        "একবার পৃথিবী ভ্রমণের সময় শিব-পার্বতী অমরপুর নগরের এক মন্দিরে বিশ্রাম নিলেন। সময় কাটাতে তাঁরা পাশা খেললেন। পার্বতী পুরোহিতকে জিজ্ঞেস করলেন কে জিতবেন; না ভেবেই তিনি বললেন, “মহাদেব।” জিতলেন পার্বতী, আর তার অসাবধান উত্তরে অসন্তুষ্ট হয়ে তাকে রোগভোগের শাপ দিলেন।",
        "কিছুদিন পরে স্বর্গের অপ্সরারা সেখান দিয়ে যাচ্ছিলেন এবং পুরোহিতকে কষ্টে দেখলেন। তাঁরা ষোল সোমবারের ব্রতের কথা বললেন: স্নান করে বেলপাতায় শিবপূজা, এই কথা শোনা, দিনে একবার আহার, আর সতেরোতম সোমবারে সকলের সঙ্গে প্রসাদ ভাগ করে ব্রত সম্পূর্ণ করা। পুরোহিত মন দিয়ে ব্রত করলেন এবং সুস্থ হলেন।",
        "পার্বতী তাকে সুস্থ দেখে কারণ জানতে চাইলেন। ব্রতের কথা শুনে তিনি পুত্র কার্তিকেয়কে ঘরে ফেরাতে এই ব্রত করলেন — এবং কার্তিকেয় ফিরে এলেন। কার্তিকেয় হারানো বন্ধুর জন্য করলেন, বন্ধু করে ভালো বিবাহ পেলেন — এভাবে ব্রতটি মন থেকে মনে ছড়াল। কথা বলে, ভক্তিভরে যে করে, শিব তার প্রার্থনা অপূর্ণ রাখেন না।",
      ],
    },
    steps: {
      en: ["Bathe early and wear clean (preferably white) clothes.", "Offer water or milk to the Shivling, then bel leaves, white flowers and chandan.", "Light a ghee diya and incense; chant “Om Namah Shivaya” 108 times.", "Read or listen to the Solah Somvar katha.", "Eat once, in the evening, after the puja — simple sattvik food."],
      hi: ["प्रातः स्नान कर स्वच्छ (संभव हो तो सफ़ेद) वस्त्र पहनें।", "शिवलिंग पर जल या दूध, फिर बेलपत्र, सफ़ेद फूल और चंदन अर्पित करें।", "घी का दीपक और धूप जलाएँ; “ॐ नमः शिवाय” 108 बार जपें।", "सोलह सोमवार की कथा पढ़ें या सुनें।", "पूजा के बाद शाम को एक बार सरल सात्विक भोजन करें।"],
      bn: ["ভোরে স্নান করে পরিষ্কার (সম্ভব হলে সাদা) কাপড় পরুন।", "শিবলিঙ্গে জল বা দুধ, তারপর বেলপাতা, সাদা ফুল ও চন্দন দিন।", "ঘিয়ের প্রদীপ ও ধূপ জ্বালুন; “ওঁ নমঃ শিবায়” ১০৮ বার জপ করুন।", "ষোল সোমবারের কথা পড়ুন বা শুনুন।", "পূজার পরে সন্ধ্যায় একবার সাধারণ সাত্ত্বিক আহার করুন।"],
    },
    food: { en: "One meal a day after the evening puja; many keep it salt-free. Fruit and milk are fine during the day.", hi: "शाम की पूजा के बाद दिन में एक बार भोजन; बहुत से लोग बिना नमक रखते हैं। दिन में फल-दूध ले सकते हैं।", bn: "সন্ধ্যার পূজার পরে দিনে একবার আহার; অনেকে লবণ ছাড়া রাখেন। দিনে ফল-দুধ চলে।" },
    udyapan: {
      en: ["Complete on the 17th Monday.", "Do the puja as usual, with a small havan if you wish.", "Offer churma (wheat, ghee and jaggery) and share it as prasad with family and neighbours.", "Give food or a gift to a couple or to someone in need."],
      hi: ["सत्रहवें सोमवार को उद्यापन करें।", "हमेशा की तरह पूजा करें, चाहें तो छोटा हवन भी।", "चूरमा (गेहूँ, घी, गुड़) का भोग लगाकर परिवार और पड़ोसियों में प्रसाद बाँटें।", "किसी दंपती या ज़रूरतमंद को भोजन या उपहार दें।"],
      bn: ["সতেরোতম সোমবারে উদযাপন করুন।", "প্রতিদিনের মতো পূজা করুন, চাইলে ছোট হোম।", "চুরমা (গম, ঘি, গুড়) ভোগ দিয়ে পরিবার ও প্রতিবেশীদের প্রসাদ দিন।", "কোনো দম্পতি বা প্রয়োজনে থাকা কাউকে খাবার বা উপহার দিন।"],
    },
    tips: {
      en: ["Start on a Monday in a shukla paksha if you can — Shravan, Kartik and Margashirsha are favourites.", "Keep a small bel plant or buy fresh bel leaves on Sunday evening so Monday morning is calm.", "If you miss a Monday for travel or health, mark it ‘skipped’ — the count simply moves on; do not keep two vrats on one day.", "Use the same katha book every week; many families gift copies at the udyapan."],
      hi: ["संभव हो तो शुक्ल पक्ष के सोमवार से आरंभ करें — श्रावण, कार्तिक और मार्गशीर्ष प्रिय माने जाते हैं।", "बेल का पौधा रखें या रविवार शाम ताज़े बेलपत्र ले आएँ, ताकि सोमवार सुबह शांत रहे।", "यात्रा या स्वास्थ्य के कारण सोमवार छूटे तो ‘छोड़ा’ चिह्नित करें — गिनती आगे बढ़ेगी; एक दिन में दो व्रत न रखें।", "हर सप्ताह एक ही कथा पुस्तक पढ़ें; कई परिवार उद्यापन पर इसकी प्रतियाँ बाँटते हैं।"],
      bn: ["সম্ভব হলে শুক্লপক্ষের সোমবার থেকে শুরু করুন — শ্রাবণ, কার্তিক ও অগ্রহায়ণ প্রিয় মাস।", "বেলগাছ রাখুন বা রবিবার সন্ধ্যায় তাজা বেলপাতা এনে রাখুন, যাতে সোমবার সকাল শান্ত থাকে।", "ভ্রমণ বা অসুস্থতায় সোমবার বাদ গেলে ‘বাদ’ চিহ্নিত করুন — গণনা এগিয়ে যাবে; একদিনে দুটি ব্রত করবেন না।", "প্রতি সপ্তাহে একই কথার বই পড়ুন; অনেক পরিবার উদযাপনে এর কপি উপহার দেন।"],
    },
    mantra: "ॐ नमः शिवाय",
  },

  "santoshi-mata": {
    slug: "santoshi-mata", kind: { type: "weekly", weekday: 5 }, counts: [16], defaultCount: 16, skipOk: true,
    name: { en: "Santoshi Mata Vrat", hi: "संतोषी माता व्रत", bn: "সন্তোষী মাতা ব্রত" },
    deity: { en: "Santoshi Mata", hi: "संतोषी माता", bn: "সন্তোষী মাতা" },
    day: { en: "16 Fridays", hi: "16 शुक्रवार", bn: "১৬টি শুক্রবার" },
    about: {
      en: "Sixteen Fridays for the Mother of Contentment, with an offering of gur and chana. The one strict rule: nothing sour on Fridays.",
      hi: "संतोष की देवी के लिए सोलह शुक्रवार, गुड़-चने के भोग के साथ। एक ही कड़ा नियम: शुक्रवार को खट्टा कुछ नहीं।",
      bn: "সন্তোষের দেবীর জন্য ষোলটি শুক্রবার, গুড়-ছোলার ভোগে। একটিই কঠোর নিয়ম: শুক্রবারে টক কিছু নয়।",
    },
    katha: {
      en: [
        "An old woman had seven sons. The youngest earned nothing, and his mother fed him only the leftovers of his brothers. Hurt, he left home to find work, and his young wife stayed behind, labouring all day for the family with little thanks.",
        "One day she saw women worshipping Santoshi Mata and asked about the vrat. “Every Friday,” they said, “offer gur and chana, hear the katha, and eat nothing sour. When your wish is fulfilled, complete it with an udyapan.” She began with the few coins she had. Within weeks her husband sent word and money; soon he came home, prosperous.",
        "At the udyapan her jealous sisters-in-law quietly taught the children to ask for something sour. The vrat was broken and trouble followed — her husband was wrongly held by the king’s men. She begged the Mother’s forgiveness, kept the udyapan again with care, and all was set right. Contentment, the katha says, comes to those who keep faith — and keep the rules — with a clean heart.",
      ],
      hi: [
        "एक बुढ़िया के सात बेटे थे। सबसे छोटा कुछ कमाता नहीं था, और माँ उसे भाइयों का बचा भोजन ही देती थी। दुखी होकर वह काम की खोज में घर छोड़ गया, और उसकी पत्नी घर पर दिनभर सबके लिए मेहनत करती रही, पर सम्मान कम मिला।",
        "एक दिन उसने स्त्रियों को संतोषी माता की पूजा करते देखा और व्रत के बारे में पूछा। उन्होंने कहा, “हर शुक्रवार गुड़-चने का भोग लगाओ, कथा सुनो और खट्टा मत खाओ। मनोकामना पूरी होने पर उद्यापन करो।” उसने अपने थोड़े से पैसों से व्रत शुरू किया। कुछ सप्ताह में पति का संदेश और धन आया; फिर वह समृद्ध होकर लौट आया।",
        "उद्यापन में ईर्ष्यालु जेठानियों ने बच्चों को चुपके से खट्टा माँगना सिखा दिया। व्रत भंग हुआ और संकट आया — राजा के सिपाहियों ने उसके पति को बिना दोष पकड़ लिया। उसने माता से क्षमा माँगी, सावधानी से फिर उद्यापन किया, और सब ठीक हो गया। कथा कहती है, संतोष उन्हीं को मिलता है जो शुद्ध मन से श्रद्धा और नियम दोनों निभाते हैं।",
      ],
      bn: [
        "এক বৃদ্ধার সাত ছেলে ছিল। সবচেয়ে ছোটটি কিছু রোজগার করত না, আর মা তাকে ভাইদের এঁটো খাবারই দিতেন। দুঃখে সে কাজের খোঁজে ঘর ছাড়ল, আর তার স্ত্রী সংসারে সারাদিন খেটেও সম্মান পেত সামান্য।",
        "একদিন সে মেয়েদের সন্তোষী মাতার পূজা করতে দেখে ব্রতের কথা জানতে চাইল। তাঁরা বললেন, “প্রতি শুক্রবার গুড়-ছোলা ভোগ দাও, কথা শোনো, আর টক খেও না। মনস্কামনা পূর্ণ হলে উদযাপন কোরো।” সে তার সামান্য পয়সা দিয়েই ব্রত শুরু করল। কয়েক সপ্তাহে স্বামীর খবর ও টাকা এল; তারপর সে সমৃদ্ধ হয়ে ফিরল।",
        "উদযাপনে হিংসুটে জায়েরা গোপনে শিশুদের টক চাইতে শেখাল। ব্রত ভঙ্গ হল, বিপদ এল — রাজার লোকেরা বিনা দোষে তার স্বামীকে ধরে নিল। সে মায়ের কাছে ক্ষমা চেয়ে যত্ন করে আবার উদযাপন করল, সব ঠিক হল। কথা বলে, শুদ্ধ মনে ভক্তি ও নিয়ম দুটোই যে রাখে, সন্তোষ তার কাছেই আসে।",
      ],
    },
    steps: {
      en: ["Bathe and place Santoshi Mata’s picture on a clean cloth with a kalash of water.", "Offer a small bowl of gur (jaggery) and roasted chana, flowers and a diya.", "Read or listen to the katha, holding a little gur-chana in your hand.", "Do aarti, take the gur-chana as prasad, and pour the kalash water on a tulsi or other plant.", "Eat once in the day — and nothing sour (no lemon, curd, tamarind, pickle, tomato) by anyone eating with you."],
      hi: ["स्नान कर स्वच्छ वस्त्र पर संतोषी माता का चित्र और जल का कलश रखें।", "थोड़ा गुड़ और भुना चना, फूल और दीपक अर्पित करें।", "हाथ में थोड़ा गुड़-चना लेकर कथा पढ़ें या सुनें।", "आरती करें, गुड़-चना प्रसाद लें और कलश का जल तुलसी या किसी पौधे में डालें।", "दिन में एक बार भोजन — और साथ खाने वाले भी खट्टा न खाएँ (नींबू, दही, इमली, अचार, टमाटर नहीं)।"],
      bn: ["স্নান করে পরিষ্কার কাপড়ে সন্তোষী মাতার ছবি ও জলভরা ঘট রাখুন।", "অল্প গুড় ও ভাজা ছোলা, ফুল ও প্রদীপ দিন।", "হাতে একটু গুড়-ছোলা নিয়ে কথা পড়ুন বা শুনুন।", "আরতি করে গুড়-ছোলা প্রসাদ নিন, ঘটের জল তুলসী বা কোনো গাছে দিন।", "দিনে একবার আহার — আর একসঙ্গে যাঁরা খাবেন তাঁরাও টক খাবেন না (লেবু, দই, তেঁতুল, আচার, টমেটো নয়)।"],
    },
    food: { en: "Nothing sour for you or those eating with you on Fridays. One meal; gur-chana as prasad.", hi: "शुक्रवार को आप और साथ खाने वाले कुछ भी खट्टा न लें। एक बार भोजन; प्रसाद में गुड़-चना।", bn: "শুক্রবারে আপনি ও সঙ্গে যাঁরা খাবেন, কেউ টক খাবেন না। একবার আহার; প্রসাদে গুড়-ছোলা।" },
    udyapan: {
      en: ["On the Friday after the 16th vrat (or when your wish is fulfilled).", "Cook kheer, puri and chana sabzi — with nothing sour anywhere in the kitchen.", "Feed eight boys (or children of the family) and give a small gift.", "Tell everyone beforehand: no sour food today, not even outside."],
      hi: ["16वें व्रत के बाद वाले शुक्रवार को (या मनोकामना पूरी होने पर)।", "खीर, पूरी और चने की सब्ज़ी बनाएँ — रसोई में कहीं भी खट्टा नहीं।", "आठ बालकों (या परिवार के बच्चों) को भोजन कराएँ और छोटा उपहार दें।", "पहले ही सबको बता दें: आज खट्टा बिल्कुल नहीं, बाहर भी नहीं।"],
      bn: ["১৬তম ব্রতের পরের শুক্রবারে (বা মনস্কামনা পূর্ণ হলে)।", "পায়েস, লুচি ও ছোলার তরকারি রাঁধুন — রান্নাঘরে কোথাও টক নয়।", "আটজন বালক (বা পরিবারের শিশুদের) খাওয়ান ও ছোট উপহার দিন।", "আগেই সবাইকে জানান: আজ টক একেবারেই নয়, বাইরেও নয়।"],
    },
    tips: {
      en: ["Make a ‘no-sour Friday’ list for the kitchen — tomatoes and curd hide in many dishes.", "Buy a small packet of roasted chana and a block of jaggery at the start; it lasts for weeks.", "Brief children gently before the udyapan; the katha itself is about that one mistake.", "If a Friday falls on travel, keep the rule of no sour food even if you cannot do the full puja."],
      hi: ["रसोई के लिए ‘खट्टा-मुक्त शुक्रवार’ सूची बनाएँ — टमाटर और दही कई व्यंजनों में छिपे होते हैं।", "आरंभ में ही भुने चने का पैकेट और गुड़ की डली ले लें; कई सप्ताह चलेगी।", "उद्यापन से पहले बच्चों को प्यार से समझा दें; कथा इसी एक भूल के बारे में है।", "यात्रा वाले शुक्रवार को पूरी पूजा न हो सके तब भी खट्टा न खाने का नियम निभाएँ।"],
      bn: ["রান্নাঘরের জন্য ‘টক-ছাড়া শুক্রবার’ তালিকা করুন — টমেটো আর দই অনেক রান্নায় লুকিয়ে থাকে।", "শুরুতেই এক প্যাকেট ভাজা ছোলা ও এক টুকরো গুড় কিনে রাখুন; অনেক সপ্তাহ চলবে।", "উদযাপনের আগে শিশুদের আদর করে বুঝিয়ে দিন; কথাটিই এই একটি ভুল নিয়ে।", "ভ্রমণের শুক্রবারে পুরো পূজা না হলেও টক না খাওয়ার নিয়ম রাখুন।"],
    },
    mantra: "ॐ श्री संतोषी महामायायै नमः",
  },

  "vaibhav-lakshmi": {
    slug: "vaibhav-lakshmi", kind: { type: "weekly", weekday: 5 }, counts: [11, 21, 51], defaultCount: 11, skipOk: true,
    name: { en: "Vaibhav Lakshmi Vrat", hi: "वैभव लक्ष्मी व्रत", bn: "বৈভব লক্ষ্মী ব্রত" },
    deity: { en: "Maa Lakshmi (Vaibhav Lakshmi)", hi: "माँ लक्ष्मी (वैभव लक्ष्मी)", bn: "মা লক্ষ্মী (বৈভব লক্ষ্মী)" },
    day: { en: "11, 21 or 51 Fridays", hi: "11, 21 या 51 शुक्रवार", bn: "১১, ২১ বা ৫১টি শুক্রবার" },
    about: {
      en: "Fridays for Lakshmi as the giver of lasting prosperity — for steady earnings, relief from debt and peace at home.",
      hi: "स्थायी समृद्धि देने वाली लक्ष्मी के लिए शुक्रवार — स्थिर आय, ऋण से मुक्ति और घर में शांति के लिए।",
      bn: "স্থায়ী সমৃদ্ধিদাত্রী লক্ষ্মীর জন্য শুক্রবার — স্থির আয়, ঋণমুক্তি ও সংসারে শান্তির জন্য।",
    },
    katha: {
      en: [
        "In a busy town lived Sheela and her husband, a gentle, hard-working couple. In time the husband fell into bad company — gambling, drink, debts — and their savings and peace slipped away. Sheela did not quarrel; she prayed.",
        "One Friday an elderly woman with a bright face came to her door and spoke of the Vaibhav Lakshmi vrat: a sankalp for a fixed number of Fridays, a kalash, a ghee diya, kheer as naivedya, the katha, and a heart free of grudges. Sheela took the sankalp and kept every Friday with care.",
        "Week by week her husband’s mind turned. He left his old company, worked honestly, repaid what he owed, and the home grew bright again. At the udyapan Sheela gave katha books to seven women, so that others too might know the way. The elderly woman, the katha says, was Lakshmi herself.",
      ],
      hi: [
        "एक व्यस्त नगर में शीला और उसके पति रहते थे — सरल और मेहनती दंपती। समय के साथ पति बुरी संगत में पड़ गया — जुआ, नशा, कर्ज़ — और उनकी बचत और शांति खोती गई। शीला झगड़ी नहीं; उसने प्रार्थना की।",
        "एक शुक्रवार उजले मुख वाली एक बुज़ुर्ग स्त्री उसके द्वार आई और वैभव लक्ष्मी व्रत के बारे में बताया: निश्चित शुक्रवारों का संकल्प, कलश, घी का दीपक, खीर का नैवेद्य, कथा, और मन में किसी के प्रति द्वेष नहीं। शीला ने संकल्प लिया और हर शुक्रवार ध्यान से व्रत किया।",
        "सप्ताह-दर-सप्ताह पति का मन बदला। उसने पुरानी संगत छोड़ी, ईमानदारी से काम किया, कर्ज़ चुकाया, और घर फिर उजला हो गया। उद्यापन पर शीला ने सात स्त्रियों को कथा पुस्तकें दीं, ताकि और भी यह मार्ग जानें। कथा कहती है, वह बुज़ुर्ग स्त्री स्वयं लक्ष्मी थीं।",
      ],
      bn: [
        "এক ব্যস্ত শহরে শীলা আর তার স্বামী থাকতেন — সরল, পরিশ্রমী দম্পতি। ক্রমে স্বামী খারাপ সঙ্গে পড়লেন — জুয়া, নেশা, ঋণ — আর তাঁদের সঞ্চয় ও শান্তি হারিয়ে যেতে লাগল। শীলা ঝগড়া করেননি; প্রার্থনা করেছিলেন।",
        "এক শুক্রবার উজ্জ্বল মুখের এক বৃদ্ধা তাঁর দরজায় এসে বৈভব লক্ষ্মী ব্রতের কথা বললেন: নির্দিষ্ট সংখ্যক শুক্রবারের সংকল্প, ঘট, ঘিয়ের প্রদীপ, পায়েসের নৈবেদ্য, কথা, আর মনে কারও প্রতি বিদ্বেষ নয়। শীলা সংকল্প নিয়ে প্রতিটি শুক্রবার যত্নে ব্রত করলেন।",
        "সপ্তাহে সপ্তাহে স্বামীর মন বদলাল। তিনি পুরনো সঙ্গ ছাড়লেন, সৎভাবে কাজ করলেন, ঋণ শোধ করলেন, আর ঘর আবার আলোয় ভরল। উদযাপনে শীলা সাতজন মহিলাকে কথার বই দিলেন, যাতে অন্যরাও পথটি জানেন। কথা বলে, সেই বৃদ্ধা ছিলেন স্বয়ং লক্ষ্মী।",
      ],
    },
    steps: {
      en: ["In the evening, place Lakshmi’s picture (Shri Yantra if you have one) on a red cloth.", "Set a kalash of water with a bowl of rice on top, and a gold or silver ornament (or a coin) in the bowl.", "Apply kumkum, offer red flowers and light a ghee diya.", "Read the Vaibhav Lakshmi katha and chant the mantra 11, 21 or 108 times.", "Offer kheer; do aarti; break the fast with the prasad."],
      hi: ["शाम को लाल वस्त्र पर लक्ष्मी का चित्र (हो तो श्री यंत्र) रखें।", "जल का कलश रखें, उस पर चावल की कटोरी और कटोरी में सोने/चाँदी का गहना या सिक्का।", "कुमकुम लगाएँ, लाल फूल चढ़ाएँ और घी का दीपक जलाएँ।", "वैभव लक्ष्मी कथा पढ़ें और मंत्र 11, 21 या 108 बार जपें।", "खीर का भोग लगाएँ, आरती करें और प्रसाद से व्रत खोलें।"],
      bn: ["সন্ধ্যায় লাল কাপড়ে লক্ষ্মীর ছবি (থাকলে শ্রীযন্ত্র) রাখুন।", "জলভরা ঘট, তার উপর চালভরা বাটি, বাটিতে সোনা/রুপোর গয়না বা মুদ্রা রাখুন।", "কুমকুম দিন, লাল ফুল দিন, ঘিয়ের প্রদীপ জ্বালুন।", "বৈভব লক্ষ্মী কথা পড়ুন ও মন্ত্র ১১, ২১ বা ১০৮ বার জপ করুন।", "পায়েস ভোগ দিয়ে আরতি করুন, প্রসাদে ব্রত ভাঙুন।"],
    },
    food: { en: "Fast through the day (fruit and milk are fine); break it after the evening puja with the kheer prasad.", hi: "दिनभर उपवास (फल-दूध ठीक); शाम की पूजा के बाद खीर प्रसाद से व्रत खोलें।", bn: "সারাদিন উপবাস (ফল-দুধ চলবে); সন্ধ্যার পূজার পরে পায়েস প্রসাদে ব্রত ভাঙুন।" },
    udyapan: {
      en: ["On the Friday after your last vrat.", "Do the puja with kheer and a coconut.", "Invite seven (or any odd number of) married women; offer haldi-kumkum and prasad.", "Give each a Vaibhav Lakshmi katha book — or share this page with them."],
      hi: ["अंतिम व्रत के बाद वाले शुक्रवार को।", "खीर और नारियल के साथ पूजा करें।", "सात (या किसी विषम संख्या में) सुहागिनों को बुलाकर हल्दी-कुमकुम और प्रसाद दें।", "हर एक को वैभव लक्ष्मी कथा पुस्तक दें — या यह पृष्ठ साझा करें।"],
      bn: ["শেষ ব্রতের পরের শুক্রবারে।", "পায়েস ও নারকেল দিয়ে পূজা করুন।", "সাতজন (বা বিজোড় সংখ্যক) সধবা মহিলাকে ডেকে হলুদ-কুমকুম ও প্রসাদ দিন।", "প্রত্যেককে বৈভব লক্ষ্মী কথার বই দিন — বা এই পাতাটি শেয়ার করুন।"],
    },
    tips: {
      en: ["Choose 11 if this is your first sankalp; you can take a fresh sankalp for 21 later.", "Clean the house on Thursday night — Lakshmi is said to love a tidy, lit home.", "Missing a Friday for periods, travel or a family crisis is allowed: mark it ‘skipped’ and continue.", "Keep a small notebook of what you are grateful for each Friday; it keeps the vrat about contentment, not only wanting."],
      hi: ["यदि यह पहला संकल्प है तो 11 चुनें; बाद में 21 का नया संकल्प ले सकते हैं।", "गुरुवार रात घर साफ़ करें — लक्ष्मी को स्वच्छ, प्रकाशित घर प्रिय माना गया है।", "मासिक धर्म, यात्रा या पारिवारिक संकट में शुक्रवार छोड़ना मान्य है: ‘छोड़ा’ चिह्नित करें और जारी रखें।", "हर शुक्रवार एक छोटी डायरी में कृतज्ञता लिखें; इससे व्रत केवल माँगने का नहीं, संतोष का भी बनता है।"],
      bn: ["প্রথম সংকল্প হলে ১১ বেছে নিন; পরে ২১-এর নতুন সংকল্প নিতে পারেন।", "বৃহস্পতিবার রাতে ঘর পরিষ্কার করুন — লক্ষ্মী পরিচ্ছন্ন, আলোকিত ঘর ভালোবাসেন বলে মানা হয়।", "ঋতুস্রাব, ভ্রমণ বা পারিবারিক বিপদে শুক্রবার বাদ দেওয়া চলে: ‘বাদ’ চিহ্নিত করে চালিয়ে যান।", "প্রতি শুক্রবার একটি ছোট খাতায় কৃতজ্ঞতা লিখুন; ব্রতটি তখন শুধু চাওয়ার নয়, সন্তোষেরও হয়।"],
    },
    mantra: "ॐ श्रीं ह्रीं श्रीं कमले कमलालये प्रसीद प्रसीद श्रीं ह्रीं श्रीं महालक्ष्म्यै नमः",
  },

  mangalvar: {
    slug: "mangalvar", kind: { type: "weekly", weekday: 2 }, counts: [21, 45], defaultCount: 21, skipOk: true,
    name: { en: "Mangalvar Vrat (Hanuman)", hi: "मंगलवार व्रत (हनुमान)", bn: "মঙ্গলবার ব্রত (হনুমান)" },
    deity: { en: "Shri Hanuman", hi: "श्री हनुमान", bn: "শ্রী হনুমান" },
    day: { en: "21 Tuesdays", hi: "21 मंगलवार", bn: "২১টি মঙ্গলবার" },
    about: {
      en: "Tuesdays for Hanumanji — for courage, protection, health and freedom from fear and trouble.",
      hi: "हनुमानजी के लिए मंगलवार — साहस, रक्षा, स्वास्थ्य और भय-संकट से मुक्ति के लिए।",
      bn: "হনুমানজির জন্য মঙ্গলবার — সাহস, সুরক্ষা, স্বাস্থ্য ও ভয়-বিপদ থেকে মুক্তির জন্য।",
    },
    katha: {
      en: [
        "A devout brahmin couple had everything but a child. The husband went to the forest to pray to Hanuman; at home his wife kept a fast every Tuesday, cooking an offering for Hanumanji and eating only after it was offered.",
        "One Tuesday she could not make the offering, and so she ate nothing at all — that day, and for six days after, until the next Tuesday came. Weak but steadfast, she fainted during the puja. Hanuman, moved by her faith, appeared and placed a bright baby boy in her arms. She named him Mangal.",
        "When her husband returned, he doubted the child’s story and, in a dark moment, tried to rid himself of the boy. Hanuman came to him in a dream and told him the truth. Ashamed, the brahmin took Mangal in his arms, and from then on the family kept the Tuesday vrat together. Faith that does not waver, the katha says, Hanuman never abandons.",
      ],
      hi: [
        "एक धर्मपरायण ब्राह्मण दंपती के पास सब कुछ था, बस संतान नहीं थी। पति वन में हनुमानजी की आराधना करने गया; घर पर पत्नी हर मंगलवार व्रत रखती, हनुमानजी के लिए भोग बनाती और भोग लगाने के बाद ही भोजन करती।",
        "एक मंगलवार वह भोग नहीं बना सकी, इसलिए उसने कुछ भी नहीं खाया — उस दिन और अगले छह दिन, अगले मंगलवार तक। कमज़ोर पर अडिग, वह पूजा करते हुए मूर्छित हो गई। उसकी श्रद्धा से प्रसन्न होकर हनुमानजी प्रकट हुए और एक तेजस्वी बालक उसकी गोद में रख दिया। उसने उसका नाम मंगल रखा।",
        "पति लौटा तो उसे बालक की बात पर संदेह हुआ और एक अंधेरे क्षण में उसने बालक से छुटकारा पाने का प्रयास किया। हनुमानजी ने स्वप्न में आकर सच बताया। लज्जित ब्राह्मण ने मंगल को गले लगा लिया, और तब से परिवार ने मिलकर मंगलवार व्रत रखा। कथा कहती है, अडिग श्रद्धा को हनुमानजी कभी नहीं छोड़ते।",
      ],
      bn: [
        "এক ধর্মপ্রাণ ব্রাহ্মণ দম্পতির সব ছিল, শুধু সন্তান ছিল না। স্বামী বনে হনুমানজির আরাধনায় গেলেন; ঘরে স্ত্রী প্রতি মঙ্গলবার উপবাস রাখতেন, হনুমানজির জন্য ভোগ রাঁধতেন আর ভোগ দেওয়ার পরেই খেতেন।",
        "এক মঙ্গলবার তিনি ভোগ রাঁধতে পারলেন না, তাই কিছুই খেলেন না — সেদিন আর পরের ছয়দিন, পরের মঙ্গলবার পর্যন্ত। দুর্বল কিন্তু অটল, পূজার সময় তিনি অজ্ঞান হয়ে পড়লেন। তাঁর ভক্তিতে প্রসন্ন হনুমানজি দেখা দিয়ে এক উজ্জ্বল শিশুকে তাঁর কোলে দিলেন। তিনি নাম রাখলেন মঙ্গল।",
        "স্বামী ফিরে শিশুর কথায় সন্দেহ করলেন এবং এক অন্ধকার মুহূর্তে তাকে সরিয়ে দিতে চাইলেন। হনুমানজি স্বপ্নে এসে সত্য জানালেন। লজ্জিত ব্রাহ্মণ মঙ্গলকে বুকে টেনে নিলেন, আর তারপর থেকে পরিবার একসঙ্গে মঙ্গলবার ব্রত রাখল। কথা বলে, অটল ভক্তিকে হনুমানজি কখনও ছাড়েন না।",
      ],
    },
    steps: {
      en: ["Bathe and wear red or saffron if you can.", "Offer Hanumanji sindoor (with jasmine oil), red flowers and a diya.", "Recite the Hanuman Chalisa once or more, and the Mangalvar katha.", "Offer gud-chana or boondi; give some to others.", "Eat once in the day — wheat and jaggery dishes are traditional; no salt for many."],
      hi: ["स्नान कर संभव हो तो लाल या केसरिया वस्त्र पहनें।", "हनुमानजी को चमेली के तेल में सिंदूर, लाल फूल और दीपक अर्पित करें।", "एक या अधिक बार हनुमान चालीसा और मंगलवार कथा का पाठ करें।", "गुड़-चना या बूंदी का भोग लगाएँ; कुछ दूसरों को भी दें।", "दिन में एक बार भोजन — गेहूँ-गुड़ के व्यंजन परंपरागत हैं; बहुत से लोग नमक नहीं लेते।"],
      bn: ["স্নান করে সম্ভব হলে লাল বা গেরুয়া কাপড় পরুন।", "হনুমানজিকে জুঁই তেলে সিঁদুর, লাল ফুল ও প্রদীপ দিন।", "একবার বা বেশি হনুমান চালিশা ও মঙ্গলবারের কথা পাঠ করুন।", "গুড়-ছোলা বা বোঁদে ভোগ দিন; কিছু অন্যদেরও দিন।", "দিনে একবার আহার — গম-গুড়ের খাবার প্রথাগত; অনেকে লবণ খান না।"],
    },
    food: { en: "One meal; many avoid salt. Wheat and jaggery (churma, gud roti) are traditional.", hi: "एक बार भोजन; बहुत से लोग नमक नहीं लेते। गेहूँ-गुड़ (चूरमा, गुड़ की रोटी) परंपरागत।", bn: "একবার আহার; অনেকে লবণ এড়ান। গম-গুড় (চুরমা, গুড়ের রুটি) প্রথাগত।" },
    udyapan: {
      en: ["On the Tuesday after the 21st vrat.", "Do the puja and recite the Hanuman Chalisa 11 times, or read Sundarkand.", "Offer a red cloth and sindoor to Hanumanji at a temple if you can.", "Feed 21 people, or donate food or blood — service is Hanuman’s way."],
      hi: ["21वें व्रत के बाद वाले मंगलवार को।", "पूजा कर हनुमान चालीसा 11 बार या सुन्दरकाण्ड का पाठ करें।", "संभव हो तो मंदिर में हनुमानजी को लाल वस्त्र और सिंदूर चढ़ाएँ।", "21 लोगों को भोजन कराएँ, या अन्न या रक्तदान करें — सेवा ही हनुमानजी का मार्ग है।"],
      bn: ["২১তম ব্রতের পরের মঙ্গলবারে।", "পূজা করে হনুমান চালিশা ১১ বার বা সুন্দরকাণ্ড পাঠ করুন।", "সম্ভব হলে মন্দিরে হনুমানজিকে লাল বস্ত্র ও সিঁদুর দিন।", "২১ জনকে খাওয়ান, বা অন্ন বা রক্তদান করুন — সেবাই হনুমানজির পথ।"],
    },
    tips: {
      en: ["Start on the first Tuesday of a shukla paksha; avoid starting in Pitru Paksha.", "Learn the Hanuman Chalisa by heart over the 21 weeks — one chaupai a few days.", "Pair the vrat with a small act of service each Tuesday; it is the spirit of the katha.", "If your work involves heavy physical labour, keep phalahar instead of a strict fast."],
      hi: ["शुक्ल पक्ष के पहले मंगलवार से आरंभ करें; पितृ पक्ष में आरंभ न करें।", "21 सप्ताह में हनुमान चालीसा कंठस्थ करें — हर कुछ दिन एक चौपाई।", "हर मंगलवार व्रत के साथ एक छोटा सेवा कार्य जोड़ें; यही कथा की भावना है।", "यदि काम में भारी शारीरिक श्रम है तो कड़े उपवास के बजाय फलाहार रखें।"],
      bn: ["শুক্লপক্ষের প্রথম মঙ্গলবার থেকে শুরু করুন; পিতৃপক্ষে শুরু করবেন না।", "২১ সপ্তাহে হনুমান চালিশা মুখস্থ করুন — কয়েকদিনে একটি চৌপাই।", "প্রতি মঙ্গলবার ব্রতের সঙ্গে একটি ছোট সেবা যোগ করুন; এটাই কথার মর্ম।", "কাজে ভারী শারীরিক পরিশ্রম থাকলে কঠোর উপবাসের বদলে ফলাহার রাখুন।"],
    },
    mantra: "ॐ हं हनुमते नमः",
  },

  brihaspativar: {
    slug: "brihaspativar", kind: { type: "weekly", weekday: 4 }, counts: [7, 16], defaultCount: 16, skipOk: true,
    name: { en: "Brihaspativar Vrat (Guruvar)", hi: "बृहस्पतिवार व्रत (गुरुवार)", bn: "বৃহস্পতিবার ব্রত (গুরুবার)" },
    deity: { en: "Lord Vishnu and Brihaspati Dev", hi: "भगवान विष्णु और बृहस्पति देव", bn: "ভগবান বিষ্ণু ও বৃহস্পতি দেব" },
    day: { en: "16 Thursdays (or 7)", hi: "16 गुरुवार (या 7)", bn: "১৬টি বৃহস্পতিবার (বা ৭টি)" },
    about: {
      en: "Thursdays for Vishnu and the guru Brihaspati — for wisdom, a good marriage, children’s studies and honest prosperity. Yellow is its colour.",
      hi: "विष्णु और गुरु बृहस्पति के लिए गुरुवार — ज्ञान, अच्छे विवाह, बच्चों की पढ़ाई और ईमानदार समृद्धि के लिए। इसका रंग पीला है।",
      bn: "বিষ্ণু ও গুরু বৃহস্পতির জন্য বৃহস্পতিবার — জ্ঞান, ভালো বিবাহ, সন্তানের পড়াশোনা ও সৎ সমৃদ্ধির জন্য। এর রং হলুদ।",
    },
    katha: {
      en: [
        "A generous king ruled a prosperous land, but his queen disliked giving. One Thursday Brihaspati Dev came to the palace as a sadhu asking for alms. The queen, busy and irritated, said she wished all this wealth would vanish so she would never be troubled again.",
        "The sadhu told her exactly how wealth leaves a house — and it did. In a few weeks the treasury was empty, the king went away to earn a living, and the queen and her maid were left with almost nothing. When the sadhu came again, the queen, humbled, fell at his feet and asked how to undo it.",
        "He taught her the Thursday vrat: wear yellow, worship Vishnu and the banana tree with chana dal and gur, hear the katha, eat once and without salt, and never turn away a guest. The queen and her maid kept it faithfully. Prosperity returned, the king came home, and the queen gave alms gladly ever after. Wealth, the katha teaches, stays where there is giving.",
      ],
      hi: [
        "एक उदार राजा समृद्ध राज्य पर शासन करता था, पर रानी को दान देना पसंद नहीं था। एक गुरुवार बृहस्पति देव साधु बनकर महल में भिक्षा माँगने आए। व्यस्त और खीजी रानी ने कहा कि काश यह सारा धन चला जाए, ताकि फिर कोई परेशानी न हो।",
        "साधु ने उसे बताया कि धन घर से कैसे जाता है — और वैसा ही हुआ। कुछ सप्ताहों में खज़ाना खाली हो गया, राजा जीविका की खोज में चला गया, और रानी व उसकी दासी के पास लगभग कुछ न बचा। जब साधु फिर आए तो विनम्र होकर रानी उनके चरणों में गिर पड़ी और उपाय पूछा।",
        "उन्होंने गुरुवार का व्रत बताया: पीले वस्त्र पहनें, चने की दाल और गुड़ से विष्णु और केले के पेड़ की पूजा करें, कथा सुनें, बिना नमक एक बार भोजन करें, और किसी अतिथि को लौटाएँ नहीं। रानी और दासी ने निष्ठा से व्रत किया। समृद्धि लौटी, राजा घर आया, और रानी फिर सदा प्रसन्न मन से दान देती रही। कथा सिखाती है, धन वहीं टिकता है जहाँ दान होता है।",
      ],
      bn: [
        "এক উদার রাজা সমৃদ্ধ রাজ্য শাসন করতেন, কিন্তু রানি দান করতে পছন্দ করতেন না। এক বৃহস্পতিবার বৃহস্পতি দেব সাধুর বেশে প্রাসাদে ভিক্ষা চাইতে এলেন। ব্যস্ত, বিরক্ত রানি বললেন, এই সব ধন চলে গেলেই ভালো, তাহলে আর কোনো ঝামেলা থাকবে না।",
        "সাধু তাঁকে বললেন ধন কীভাবে ঘর থেকে চলে যায় — আর তাই হল। কয়েক সপ্তাহে কোষাগার খালি হল, রাজা জীবিকার খোঁজে চলে গেলেন, রানি আর তাঁর দাসীর কাছে প্রায় কিছুই রইল না। সাধু আবার এলে বিনীত রানি তাঁর পায়ে পড়ে প্রতিকার জানতে চাইলেন।",
        "তিনি বৃহস্পতিবারের ব্রত শেখালেন: হলুদ কাপড় পরো, ছোলার ডাল ও গুড় দিয়ে বিষ্ণু ও কলাগাছের পূজা করো, কথা শোনো, লবণ ছাড়া একবার খাও, আর কোনো অতিথিকে ফিরিয়ো না। রানি ও দাসী নিষ্ঠাভরে ব্রত করলেন। সমৃদ্ধি ফিরল, রাজা ঘরে এলেন, আর রানি চিরকাল খুশিমনে দান করলেন। কথা শেখায়, যেখানে দান আছে, ধন সেখানেই থাকে।",
      ],
    },
    steps: {
      en: ["Bathe and wear yellow; place Vishnu’s picture on a yellow cloth.", "Offer chana dal, gur, turmeric, yellow flowers and a ghee diya.", "If you can, water a banana plant and offer it chana dal and gur.", "Read the Brihaspativar katha and chant “Om Brim Brihaspataye Namah” 108 times.", "Eat once, without salt, with something yellow (besan, chana dal, banana)."],
      hi: ["स्नान कर पीले वस्त्र पहनें; पीले कपड़े पर विष्णु का चित्र रखें।", "चने की दाल, गुड़, हल्दी, पीले फूल और घी का दीपक अर्पित करें।", "संभव हो तो केले के पौधे को जल दें और चने की दाल व गुड़ चढ़ाएँ।", "बृहस्पतिवार कथा पढ़ें और “ॐ बृं बृहस्पतये नमः” 108 बार जपें।", "बिना नमक एक बार भोजन, कुछ पीला (बेसन, चने की दाल, केला) सहित।"],
      bn: ["স্নান করে হলুদ কাপড় পরুন; হলুদ কাপড়ে বিষ্ণুর ছবি রাখুন।", "ছোলার ডাল, গুড়, হলুদ, হলুদ ফুল ও ঘিয়ের প্রদীপ দিন।", "সম্ভব হলে কলাগাছে জল দিয়ে ছোলার ডাল ও গুড় দিন।", "বৃহস্পতিবারের কথা পড়ুন ও “ওঁ বৃং বৃহস্পতয়ে নমঃ” ১০৮ বার জপ করুন।", "লবণ ছাড়া একবার আহার, হলুদ কিছু (বেসন, ছোলার ডাল, কলা) সহ।"],
    },
    food: { en: "One meal without salt; yellow foods. Many avoid washing hair and cutting nails on Thursdays.", hi: "बिना नमक एक बार भोजन; पीले खाद्य। बहुत से लोग गुरुवार को बाल धोना और नाखून काटना टालते हैं।", bn: "লবণ ছাড়া একবার আহার; হলুদ খাবার। অনেকে বৃহস্পতিবার চুল ধোয়া ও নখ কাটা এড়ান।" },
    udyapan: {
      en: ["On the 17th Thursday (or the 8th, if you chose 7).", "Do the puja in yellow, with a small havan if you wish.", "Give yellow cloth, chana dal, gur, turmeric and bananas to a brahmin or someone in need.", "Feed a guest or a cow; give books or fees to a student — Brihaspati is the guru."],
      hi: ["17वें गुरुवार को (या 7 चुना हो तो 8वें)।", "पीले वस्त्रों में पूजा करें, चाहें तो छोटा हवन।", "किसी ब्राह्मण या ज़रूरतमंद को पीला वस्त्र, चने की दाल, गुड़, हल्दी और केले दें।", "किसी अतिथि या गाय को भोजन दें; किसी विद्यार्थी को पुस्तकें या फ़ीस दें — बृहस्पति गुरु हैं।"],
      bn: ["১৭তম বৃহস্পতিবারে (বা ৭টি বেছে নিলে ৮ম)।", "হলুদ কাপড়ে পূজা করুন, চাইলে ছোট হোম।", "কোনো ব্রাহ্মণ বা প্রয়োজনে থাকা কাউকে হলুদ কাপড়, ছোলার ডাল, গুড়, হলুদ ও কলা দিন।", "কোনো অতিথি বা গরুকে খাওয়ান; কোনো ছাত্রকে বই বা ফি দিন — বৃহস্পতি গুরু।"],
    },
    tips: {
      en: ["Start in a shukla paksha; avoid Pitru Paksha and the months when Guru is said to be ‘set’ — a local panchang will tell you.", "Keep one yellow outfit just for Thursdays; it saves a morning decision.", "Bengali households: this sits well alongside your weekly Thursday Lakshmi puja — do both, Lakshmi in the evening.", "Turn the katha’s lesson into a habit: put aside a small amount every Thursday to give."],
      hi: ["शुक्ल पक्ष में आरंभ करें; पितृ पक्ष और गुरु अस्त के समय से बचें — स्थानीय पंचांग बताएगा।", "गुरुवार के लिए एक पीला वस्त्र अलग रखें; सुबह का निर्णय बच जाता है।", "बंगाली परिवार: यह साप्ताहिक गुरुवार लक्ष्मी पूजा के साथ अच्छी तरह चलता है — दोनों करें, लक्ष्मी पूजा शाम को।", "कथा की सीख को आदत बनाएँ: हर गुरुवार दान के लिए थोड़ा धन अलग रखें।"],
      bn: ["শুক্লপক্ষে শুরু করুন; পিতৃপক্ষ ও গুরু অস্তের সময় এড়ান — স্থানীয় পঞ্জিকা বলে দেবে।", "বৃহস্পতিবারের জন্য একটি হলুদ পোশাক আলাদা রাখুন; সকালের সিদ্ধান্ত বাঁচে।", "বাঙালি পরিবার: সাপ্তাহিক বৃহস্পতিবারের লক্ষ্মীপূজার সঙ্গে এটি ভালো মেলে — দুটোই করুন, লক্ষ্মীপূজা সন্ধ্যায়।", "কথার শিক্ষাকে অভ্যাস করুন: প্রতি বৃহস্পতিবার দানের জন্য কিছু টাকা আলাদা রাখুন।"],
    },
    mantra: "ॐ बृं बृहस्पतये नमः",
  },

  ekadashi: {
    slug: "ekadashi", kind: { type: "ekadashi" }, counts: [11, 24], defaultCount: 24, skipOk: true,
    name: { en: "Ekadashi Vrat Sankalp", hi: "एकादशी व्रत संकल्प", bn: "একাদশী ব্রত সংকল্প" },
    deity: { en: "Lord Vishnu", hi: "भगवान विष्णु", bn: "ভগবান বিষ্ণু" },
    day: { en: "11 or 24 Ekadashis (a year)", hi: "11 या 24 एकादशी (एक वर्ष)", bn: "১১ বা ২৪টি একাদশী (এক বছর)" },
    about: {
      en: "The fortnightly fast for Vishnu on the eleventh lunar day. Dates and parana (fast-breaking) windows are worked out for your city.",
      hi: "चंद्र मास की ग्यारहवीं तिथि पर विष्णु के लिए पाक्षिक व्रत। तिथियाँ और पारण का समय आपके शहर के अनुसार निकाले जाते हैं।",
      bn: "চান্দ্র মাসের একাদশ তিথিতে বিষ্ণুর জন্য পাক্ষিক উপবাস। তারিখ ও পারণের সময় আপনার শহর অনুযায়ী গণনা করা হয়।",
    },
    katha: {
      en: [
        "Long ago a demon named Mura troubled the gods and the worlds. Vishnu fought him for ages and, weary, went to rest in a cave at Badrikashram. When Mura crept in to strike the sleeping Lord, a radiant maiden sprang from Vishnu’s body and destroyed him in a moment.",
        "Vishnu woke and, pleased, asked her name. Since she had appeared on the eleventh day of the waning moon, he called her Ekadashi and gave her a boon: whoever fasts on her day with devotion would be freed from sin and come close to him. This is the Utpanna Ekadashi story — the birth of Ekadashi herself.",
        "Each of the twenty-four Ekadashis of the year has its own katha and name; read the one for the day on the Ekadashi page or in the Ekadashi book.",
      ],
      hi: [
        "बहुत पहले मुर नामक दैत्य देवताओं और लोकों को सताता था। विष्णु ने युगों तक उससे युद्ध किया और थककर बद्रिकाश्रम की एक गुफा में विश्राम करने गए। जब मुर सोए हुए प्रभु पर वार करने आया, तब विष्णु के शरीर से एक तेजस्वी कन्या प्रकट हुई और क्षण में उसका अंत कर दिया।",
        "विष्णु ने जागकर प्रसन्न हो उसका नाम पूछा। कृष्ण पक्ष की ग्यारहवीं तिथि को प्रकट होने के कारण उन्होंने उसे एकादशी कहा और वर दिया: जो उसके दिन श्रद्धा से उपवास करेगा, वह पापमुक्त होकर उनके निकट आएगा। यही उत्पन्ना एकादशी की कथा है — स्वयं एकादशी का जन्म।",
        "वर्ष की चौबीस एकादशियों में हर एक की अपनी कथा और नाम है; उस दिन की कथा एकादशी पृष्ठ या एकादशी पुस्तक में पढ़ें।",
      ],
      bn: [
        "বহু আগে মুর নামে এক দৈত্য দেবতা ও লোকসমূহকে উৎপীড়ন করত। বিষ্ণু যুগ যুগ ধরে তার সঙ্গে যুদ্ধ করে ক্লান্ত হয়ে বদরিকাশ্রমের এক গুহায় বিশ্রামে গেলেন। মুর যখন নিদ্রিত প্রভুকে আঘাত করতে এল, তখন বিষ্ণুর দেহ থেকে এক জ্যোতির্ময়ী কন্যা আবির্ভূত হয়ে নিমেষে তাকে বধ করলেন।",
        "বিষ্ণু জেগে প্রসন্ন হয়ে তাঁর নাম জানতে চাইলেন। কৃষ্ণপক্ষের একাদশ তিথিতে আবির্ভূত হওয়ায় তিনি তাঁকে একাদশী বললেন এবং বর দিলেন: যে তাঁর দিনে ভক্তিভরে উপবাস করবে, সে পাপমুক্ত হয়ে তাঁর কাছে আসবে। এটাই উৎপন্না একাদশীর কথা — একাদশীর নিজের জন্ম।",
        "বছরের চব্বিশটি একাদশীর প্রত্যেকটির নিজস্ব কথা ও নাম আছে; সেদিনের কথা একাদশী পাতায় বা একাদশী বইয়ে পড়ুন।",
      ],
    },
    steps: {
      en: ["On Dashami (the day before), eat a light sattvik meal before sunset; no grains after that.", "On Ekadashi, bathe early, worship Vishnu with tulsi, flowers and a diya.", "Fast as you are able: nirjala, phalahar, or one simple non-grain meal.", "Read the day’s Ekadashi katha, chant Vishnu’s names, and stay awake a little longer in the evening for kirtan if you can.", "Break the fast (parana) the next morning within the window shown for your city."],
      hi: ["दशमी (एक दिन पहले) सूर्यास्त से पहले हल्का सात्विक भोजन; उसके बाद अन्न नहीं।", "एकादशी को प्रातः स्नान कर तुलसी, फूल और दीपक से विष्णु पूजन करें।", "सामर्थ्य अनुसार उपवास: निर्जला, फलाहार या बिना अन्न का एक सादा भोजन।", "उस दिन की एकादशी कथा पढ़ें, विष्णु नाम जपें, संभव हो तो शाम को कीर्तन के लिए थोड़ा देर जागें।", "अगली सुबह आपके शहर के लिए दिखाए गए समय में पारण करें।"],
      bn: ["দশমীতে (আগের দিন) সূর্যাস্তের আগে হালকা সাত্ত্বিক আহার; তারপর অন্ন নয়।", "একাদশীতে ভোরে স্নান করে তুলসী, ফুল ও প্রদীপে বিষ্ণুপূজা করুন।", "সামর্থ্য অনুযায়ী উপবাস: নির্জলা, ফলাহার বা অন্ন ছাড়া একবারের সাধারণ আহার।", "সেদিনের একাদশী কথা পড়ুন, বিষ্ণুনাম জপ করুন, পারলে সন্ধ্যায় কীর্তনে একটু বেশি জাগুন।", "পরদিন সকালে আপনার শহরের জন্য দেখানো সময়ে পারণ করুন।"],
    },
    food: { en: "No rice, wheat, pulses or grains. Fruit, milk, nuts, sabudana, potato, rock salt (sendha namak) are common choices.", hi: "चावल, गेहूँ, दाल या कोई अन्न नहीं। फल, दूध, मेवे, साबूदाना, आलू, सेंधा नमक सामान्य विकल्प हैं।", bn: "চাল, গম, ডাল বা কোনো শস্য নয়। ফল, দুধ, বাদাম, সাবু, আলু, সৈন্ধব লবণ সাধারণ পছন্দ।" },
    udyapan: {
      en: ["After your 24th Ekadashi (traditionally at Margashirsha or Kartik).", "Do the puja with 24 or 26 diyas, or a small havan.", "Feed brahmins or anyone in need, and give fruit, cloth or a copy of the Gita.", "Keep a quiet day of gratitude; many begin the next year’s sankalp the same day."],
      hi: ["24वीं एकादशी के बाद (परंपरा से मार्गशीर्ष या कार्तिक में)।", "24 या 26 दीपकों के साथ पूजा, या छोटा हवन करें।", "ब्राह्मणों या ज़रूरतमंदों को भोजन कराएँ, और फल, वस्त्र या गीता की प्रति दें।", "कृतज्ञता का शांत दिन रखें; बहुत से लोग उसी दिन अगले वर्ष का संकल्प लेते हैं।"],
      bn: ["২৪তম একাদশীর পরে (প্রথা অনুযায়ী অগ্রহায়ণ বা কার্তিকে)।", "২৪ বা ২৬টি প্রদীপে পূজা, বা ছোট হোম করুন।", "ব্রাহ্মণ বা প্রয়োজনে থাকা কাউকে খাওয়ান, ফল, বস্ত্র বা গীতার একটি কপি দিন।", "কৃতজ্ঞতার একটি শান্ত দিন রাখুন; অনেকে সেদিনই পরের বছরের সংকল্প নেন।"],
    },
    tips: {
      en: ["Set your city and tradition (Smarta or Vaishnava) in My practice first — the dates depend on both.", "Parana is part of the vrat: break the fast within the window, not after Dvadashi ends.", "Plan Dashami dinner early; a heavy late meal makes Ekadashi hard.", "If you cannot fast fully, phalahar with sincere puja is better than giving up the sankalp."],
      hi: ["पहले मेरी साधना में अपना शहर और परंपरा (स्मार्त या वैष्णव) चुनें — तिथियाँ दोनों पर निर्भर हैं।", "पारण भी व्रत का अंग है: समय-सीमा में व्रत खोलें, द्वादशी समाप्त होने के बाद नहीं।", "दशमी का रात्रि भोजन जल्दी रखें; देर का भारी भोजन एकादशी कठिन बना देता है।", "पूरा उपवास संभव न हो तो सच्ची पूजा के साथ फलाहार संकल्प छोड़ने से बेहतर है।"],
      bn: ["আগে আমার সাধনা-তে আপনার শহর ও পরম্পরা (স্মার্ত বা বৈষ্ণব) বেছে নিন — তারিখ দুটোর উপরই নির্ভর করে।", "পারণও ব্রতের অংশ: নির্দিষ্ট সময়ে ব্রত ভাঙুন, দ্বাদশী শেষ হওয়ার পরে নয়।", "দশমীর রাতের খাবার তাড়াতাড়ি সারুন; দেরির ভারী খাবার একাদশী কঠিন করে।", "পুরো উপবাস সম্ভব না হলে আন্তরিক পূজার সঙ্গে ফলাহার সংকল্প ছেড়ে দেওয়ার চেয়ে ভালো।"],
    },
    mantra: "ॐ नमो भगवते वासुदेवाय",
  },

  "sawan-somvar": {
    slug: "sawan-somvar", kind: { type: "sawan" }, counts: [0], defaultCount: 0, skipOk: true,
    name: { en: "Sawan Somvar Vrat", hi: "सावन सोमवार व्रत", bn: "শ্রাবণ সোমবার ব্রত" },
    deity: { en: "Lord Shiva", hi: "भगवान शिव", bn: "ভগবান শিব" },
    day: { en: "Every Monday of Shravan (4 or 5)", hi: "श्रावण के सभी सोमवार (4 या 5)", bn: "শ্রাবণের প্রতিটি সোমবার (৪ বা ৫টি)" },
    about: {
      en: "The Mondays of Shravan, the month most dear to Shiva — jalabhishek, bel leaves and a simple fast. Dates follow the North Indian (purnimanta) Shravan for your city.",
      hi: "शिव के सबसे प्रिय श्रावण मास के सोमवार — जलाभिषेक, बेलपत्र और सरल व्रत। तिथियाँ आपके शहर के लिए उत्तर भारतीय (पूर्णिमांत) श्रावण के अनुसार।",
      bn: "শিবের সবচেয়ে প্রিয় শ্রাবণ মাসের সোমবার — জলাভিষেক, বেলপাতা ও সরল উপবাস। তারিখ আপনার শহরের জন্য উত্তর ভারতীয় (পূর্ণিমান্ত) শ্রাবণ অনুযায়ী।",
    },
    katha: {
      en: [
        "When the gods and asuras churned the ocean for amrit, the first thing to rise was halahal, a poison that could burn the worlds. Everyone fled. Shiva alone stepped forward and drank it, holding it in his throat, which turned blue — and he became Neelkanth.",
        "To cool the burning, the gods poured water and offered cooling leaves over him. This happened, it is said, in the month of Shravan — and so in Shravan devotees pour water and milk on the Shivling and offer bel leaves, as the gods did.",
        "Shravan is also when Parvati’s long penance to win Shiva as her husband bore fruit; for this reason young women keep these Mondays hoping for a loving marriage, and married couples for each other’s wellbeing.",
      ],
      hi: [
        "जब देवताओं और असुरों ने अमृत के लिए समुद्र मंथन किया, तो सबसे पहले हलाहल विष निकला, जो लोकों को जला सकता था। सब भाग खड़े हुए। केवल शिव आगे आए और उसे पीकर कंठ में रोक लिया, जो नीला पड़ गया — और वे नीलकंठ कहलाए।",
        "जलन शांत करने के लिए देवताओं ने उन पर जल डाला और शीतल पत्ते अर्पित किए। कहा जाता है, यह श्रावण मास में हुआ — इसीलिए श्रावण में भक्त शिवलिंग पर जल और दूध चढ़ाते हैं और बेलपत्र अर्पित करते हैं, जैसे देवताओं ने किया था।",
        "श्रावण में ही शिव को पति रूप में पाने के लिए पार्वती का लंबा तप फलीभूत हुआ; इसलिए कन्याएँ प्रेमपूर्ण विवाह की आशा में और दंपती एक-दूसरे के कल्याण के लिए ये सोमवार रखते हैं।",
      ],
      bn: [
        "দেবতা ও অসুররা অমৃতের জন্য সমুদ্রমন্থন করলে প্রথমেই উঠল হলাহল, যে বিষ লোকসমূহ পুড়িয়ে দিতে পারত। সবাই পালাল। একমাত্র শিব এগিয়ে এসে তা পান করে কণ্ঠে ধরে রাখলেন, কণ্ঠ নীল হল — তিনি হলেন নীলকণ্ঠ।",
        "জ্বালা শান্ত করতে দেবতারা তাঁর উপর জল ঢাললেন ও শীতল পাতা দিলেন। বলা হয়, এটি শ্রাবণ মাসে ঘটেছিল — তাই শ্রাবণে ভক্তরা শিবলিঙ্গে জল ও দুধ ঢালেন, বেলপাতা দেন, যেমন দেবতারা দিয়েছিলেন।",
        "শ্রাবণেই শিবকে পতিরূপে পেতে পার্বতীর দীর্ঘ তপস্যা সফল হয়েছিল; তাই কুমারীরা প্রেমময় বিবাহের আশায় এবং দম্পতিরা পরস্পরের মঙ্গলের জন্য এই সোমবারগুলি রাখেন।",
      ],
    },
    steps: {
      en: ["Bathe early; take water (Ganga jal if you have it) to a Shiva temple or your home Shivling.", "Pour water and then milk slowly while chanting “Om Namah Shivaya”.", "Offer bel leaves, dhatura, white flowers and chandan; light a diya.", "Read this katha or Shiva Chalisa; sit quietly for a few minutes.", "Fast or eat once in the evening — phalahar is fine."],
      hi: ["प्रातः स्नान कर जल (हो तो गंगाजल) लेकर शिव मंदिर या घर के शिवलिंग पर जाएँ।", "“ॐ नमः शिवाय” जपते हुए धीरे-धीरे जल और फिर दूध चढ़ाएँ।", "बेलपत्र, धतूरा, सफ़ेद फूल और चंदन अर्पित करें; दीपक जलाएँ।", "यह कथा या शिव चालीसा पढ़ें; कुछ मिनट शांत बैठें।", "उपवास करें या शाम को एक बार भोजन — फलाहार ठीक है।"],
      bn: ["ভোরে স্নান করে জল (থাকলে গঙ্গাজল) নিয়ে শিবমন্দির বা বাড়ির শিবলিঙ্গে যান।", "“ওঁ নমঃ শিবায়” জপ করতে করতে ধীরে জল ও তারপর দুধ ঢালুন।", "বেলপাতা, ধুতুরা, সাদা ফুল ও চন্দন দিন; প্রদীপ জ্বালুন।", "এই কথা বা শিব চালিশা পড়ুন; কয়েক মিনিট শান্ত হয়ে বসুন।", "উপবাস রাখুন বা সন্ধ্যায় একবার খান — ফলাহার চলবে।"],
    },
    food: { en: "Phalahar or one evening meal; many avoid onion, garlic and non-vegetarian food for the whole month.", hi: "फलाहार या शाम को एक बार भोजन; बहुत से लोग पूरे मास प्याज़, लहसुन और मांसाहार नहीं लेते।", bn: "ফলাহার বা সন্ধ্যায় একবার আহার; অনেকে পুরো মাস পেঁয়াজ, রসুন ও আমিষ এড়ান।" },
    udyapan: {
      en: ["After the last Monday of Shravan.", "Do a fuller abhishek with panchamrit, and a small havan if you wish.", "Feed a few people or give to a Shiva temple’s seva.", "Many continue with Solah Somvar from here — start a new sankalp."],
      hi: ["श्रावण के अंतिम सोमवार के बाद।", "पंचामृत से विस्तृत अभिषेक करें, चाहें तो छोटा हवन।", "कुछ लोगों को भोजन कराएँ या शिव मंदिर की सेवा में दान दें।", "बहुत से लोग यहीं से सोलह सोमवार आरंभ करते हैं — नया संकल्प लें।"],
      bn: ["শ্রাবণের শেষ সোমবারের পরে।", "পঞ্চামৃতে বিস্তৃত অভিষেক করুন, চাইলে ছোট হোম।", "কয়েকজনকে খাওয়ান বা শিবমন্দিরের সেবায় দান করুন।", "অনেকে এখান থেকেই ষোল সোমবার শুরু করেন — নতুন সংকল্প নিন।"],
    },
    tips: {
      en: ["Temples are crowded on Sawan Mondays — go at sunrise, or do the abhishek at home with the same love.", "Carry your own small lota and bel leaves; skip plastic offerings.", "In South India and Bengal (amanta calendars) Shravan starts about two weeks later; follow your family custom.", "Combine with the japa counter: one mala of “Om Namah Shivaya” each Monday adds up beautifully."],
      hi: ["सावन सोमवार को मंदिरों में भीड़ रहती है — सूर्योदय पर जाएँ, या उसी प्रेम से घर पर अभिषेक करें।", "अपना छोटा लोटा और बेलपत्र साथ रखें; प्लास्टिक की चढ़ावा सामग्री न लें।", "दक्षिण भारत और बंगाल (अमांत पंचांग) में श्रावण लगभग दो सप्ताह बाद आरंभ होता है; अपनी पारिवारिक परंपरा मानें।", "जप माला के साथ जोड़ें: हर सोमवार “ॐ नमः शिवाय” की एक माला सुंदर रूप से जुड़ती जाती है।"],
      bn: ["শ্রাবণ সোমবারে মন্দিরে ভিড় হয় — সূর্যোদয়ে যান, বা একই ভালোবাসায় বাড়িতে অভিষেক করুন।", "নিজের ছোট ঘটি ও বেলপাতা সঙ্গে রাখুন; প্লাস্টিকের নৈবেদ্য এড়ান।", "দক্ষিণ ভারত ও বাংলায় (অমান্ত পঞ্জিকা) শ্রাবণ প্রায় দুই সপ্তাহ পরে শুরু হয়; পারিবারিক প্রথা মানুন।", "জপমালার সঙ্গে মেলান: প্রতি সোমবার “ওঁ নমঃ শিবায়”-এর এক মালা সুন্দরভাবে জমে ওঠে।"],
    },
    mantra: "ॐ नमः शिवाय",
  },
};

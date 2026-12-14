/** Steps shared by many vidhis, written once. A vidhi lists them by key, e.g. "achaman", "sankalp". */
type T3 = { en: string; hi: string; bn: string };
export type Block = { t: T3; d: T3; mantra?: string };

export const COMMON: Record<string, Block> = {
  prepare: {
    t: { en: "Prepare yourself and the place", hi: "स्वयं और स्थान की तैयारी", bn: "নিজের ও স্থানের প্রস্তুতি" },
    d: {
      en: "Bathe and wear clean clothes. Clean the puja place, sprinkle a little water, and sit on an asan facing east or north. Keep everything within reach before you begin.",
      hi: "स्नान कर स्वच्छ वस्त्र पहनें। पूजा स्थान साफ़ करें, थोड़ा जल छिड़कें और आसन पर पूर्व या उत्तर की ओर मुख करके बैठें। आरंभ से पहले सारी सामग्री पास रख लें।",
      bn: "স্নান করে পরিষ্কার কাপড় পরুন। পুজোর জায়গা পরিষ্কার করে একটু জল ছিটিয়ে আসনে পূর্ব বা উত্তরমুখী হয়ে বসুন। শুরু করার আগে সব সামগ্রী হাতের কাছে রাখুন।",
    },
  },
  achaman: {
    t: { en: "Achaman (sipping water)", hi: "आचमन", bn: "আচমন" },
    d: {
      en: "Take a little water in the right palm and sip it three times, saying one name each time; then wash the hand. It marks the start of worship with a clean body and mind.",
      hi: "दाहिनी हथेली में थोड़ा जल लेकर तीन बार आचमन करें, हर बार एक नाम बोलें; फिर हाथ धो लें। यह शुद्ध तन-मन से पूजा के आरंभ का संकेत है।",
      bn: "ডান হাতের তালুতে একটু জল নিয়ে তিনবার আচমন করুন, প্রতিবার একটি নাম বলুন; তারপর হাত ধুয়ে নিন। এটি শুদ্ধ দেহ-মনে পুজো শুরুর চিহ্ন।",
    },
    mantra: "ॐ केशवाय नमः । ॐ नारायणाय नमः । ॐ माधवाय नमः ।",
  },
  ganesh: {
    t: { en: "Remember Shri Ganesh first", hi: "पहले श्री गणेश स्मरण", bn: "প্রথমে শ্রীগণেশ স্মরণ" },
    d: {
      en: "Every puja begins with Ganesh, the remover of obstacles. Offer a flower and a little akshat to the Ganesh murti (or a betel nut kept as Ganesh) and bow.",
      hi: "हर पूजा विघ्नहर्ता गणेश से आरंभ होती है। गणेश मूर्ति (या गणेश रूप में रखी सुपारी) पर एक फूल और थोड़ा अक्षत चढ़ाकर प्रणाम करें।",
      bn: "প্রতিটি পুজো বিঘ্নহর্তা গণেশ দিয়ে শুরু হয়। গণেশ মূর্তি (বা গণেশ রূপে রাখা সুপুরি)-তে একটি ফুল ও একটু আতপ চাল দিয়ে প্রণাম করুন।",
    },
    mantra: "ॐ गं गणपतये नमः",
  },
  sankalp: {
    t: { en: "Sankalp (intention)", hi: "संकल्प", bn: "সংকল্প" },
    d: {
      en: "Hold a little water, akshat and a flower in the right hand. Say your name, your family’s gotra if you know it, the place, today’s date, and why you are doing this puja. Then let the water fall to the ground or into a plate.",
      hi: "दाहिने हाथ में थोड़ा जल, अक्षत और फूल लें। अपना नाम, गोत्र (ज्ञात हो तो), स्थान, आज की तिथि और पूजा का उद्देश्य बोलें। फिर जल भूमि या थाली में छोड़ दें।",
      bn: "ডান হাতে একটু জল, আতপ চাল ও ফুল নিন। নিজের নাম, গোত্র (জানা থাকলে), স্থান, আজকের তিথি ও পুজোর উদ্দেশ্য বলুন। তারপর জল মাটিতে বা থালায় ছেড়ে দিন।",
    },
  },
  kalash: {
    t: { en: "Set up the kalash", hi: "कलश स्थापना", bn: "ঘটস্থাপন" },
    d: {
      en: "Draw a small swastik on the kalash with kumkum and tie moli round its neck. Fill it with water, add a coin, a little akshat and a betel nut, set five mango leaves in the mouth and place a coconut on top. Put it to the right of the deity on a little rice.",
      hi: "कलश पर कुमकुम से छोटा स्वस्तिक बनाएँ और गले में मौली बाँधें। जल भरें, उसमें सिक्का, थोड़ा अक्षत और सुपारी डालें, मुख पर पाँच आम के पत्ते लगाएँ और ऊपर नारियल रखें। थोड़े चावल पर देवता के दाहिनी ओर रखें।",
      bn: "ঘটে কুমকুম দিয়ে ছোট স্বস্তিক আঁকুন ও গলায় লাল সুতো বাঁধুন। জল ভরে তাতে একটি মুদ্রা, একটু আতপ চাল ও সুপুরি দিন, মুখে পাঁচটি আমপাতা রেখে ওপরে ডাব বা নারকেল বসান। একটু চালের ওপর দেবতার ডানদিকে রাখুন।",
    },
    mantra: "ॐ वरुणाय नमः",
  },
  dhyana: {
    t: { en: "Invite the deity (dhyana and avahan)", hi: "ध्यान और आवाहन", bn: "ধ্যান ও আবাহন" },
    d: {
      en: "Close your eyes for a moment and picture the deity before you. With folded hands, invite them to the seat you have prepared and offer a flower.",
      hi: "क्षणभर आँखें बंद कर सामने देवता का ध्यान करें। हाथ जोड़कर उन्हें तैयार आसन पर पधारने का आमंत्रण दें और एक फूल अर्पित करें।",
      bn: "এক মুহূর্ত চোখ বন্ধ করে সামনে দেবতাকে কল্পনা করুন। হাতজোড় করে প্রস্তুত আসনে আসার আমন্ত্রণ জানিয়ে একটি ফুল দিন।",
    },
  },
  panchopachara: {
    t: { en: "Five offerings (panchopachara)", hi: "पंचोपचार पूजन", bn: "পঞ্চোপচার পূজা" },
    d: {
      en: "Offer, one after another: chandan or kumkum (gandha), flowers (pushpa), incense (dhoop), the lamp (deep), and food (naivedya). Say the deity’s name with “namah” at each offering.",
      hi: "क्रम से अर्पित करें: चंदन या कुमकुम (गंध), फूल (पुष्प), धूप, दीप और नैवेद्य। हर अर्पण पर देवता का नाम लेकर “नमः” बोलें।",
      bn: "একে একে নিবেদন করুন: চন্দন বা কুমকুম (গন্ধ), ফুল (পুষ্প), ধূপ, প্রদীপ ও নৈবেদ্য। প্রতিটি নিবেদনে দেবতার নাম নিয়ে “নমঃ” বলুন।",
    },
  },
  naivedya: {
    t: { en: "Offer naivedya", hi: "नैवेद्य अर्पण", bn: "নৈবেদ্য নিবেদন" },
    d: {
      en: "Place the food before the deity with a tulsi leaf on it (except for Ganesh and Shiva, where tulsi is not used). Sprinkle a few drops of water around it, invite the deity to accept it, and wait a minute in silence.",
      hi: "भोग पर तुलसी पत्ता रखकर देवता के सामने रखें (गणेश और शिव को तुलसी नहीं चढ़ाई जाती)। चारों ओर जल की कुछ बूँदें छिड़कें, ग्रहण करने की प्रार्थना करें और एक मिनट मौन रहें।",
      bn: "ভোগের ওপর তুলসীপাতা রেখে দেবতার সামনে রাখুন (গণেশ ও শিবকে তুলসী দেওয়া হয় না)। চারপাশে কয়েক ফোঁটা জল ছিটিয়ে গ্রহণের প্রার্থনা করুন, এক মিনিট নীরব থাকুন।",
    },
  },
  aarti: {
    t: { en: "Aarti", hi: "आरती", bn: "আরতি" },
    d: {
      en: "Light camphor or a ghee lamp in the thali. Wave it clockwise before the deity — four times at the feet, twice at the middle, once at the face, then seven times around — while the family sings the aarti and rings the bell. Then take the warmth of the flame with both palms to your eyes.",
      hi: "थाली में कपूर या घी का दीपक जलाएँ। देवता के सामने घड़ी की दिशा में घुमाएँ — चार बार चरणों में, दो बार मध्य में, एक बार मुख पर, फिर सात बार पूरे स्वरूप पर — परिवार आरती गाए और घंटी बजाए। फिर दोनों हथेलियों से ज्योति का ताप आँखों पर लें।",
      bn: "থালায় কর্পূর বা ঘিয়ের প্রদীপ জ্বালুন। দেবতার সামনে ঘড়ির কাঁটার দিকে ঘোরান — চারবার পায়ে, দুবার মাঝে, একবার মুখে, তারপর সাতবার সম্পূর্ণ রূপে — পরিবার আরতি গাইবে, ঘণ্টা বাজাবে। তারপর দুই হাতে প্রদীপের উত্তাপ চোখে নিন।",
    },
  },
  kshama: {
    t: { en: "Ask forgiveness and close", hi: "क्षमा प्रार्थना और समापन", bn: "ক্ষমা প্রার্থনা ও সমাপ্তি" },
    d: {
      en: "With folded hands, ask forgiveness for anything missed or done wrongly. Bow, and if you will keep the murti, simply thank the deity; for a clay murti that will be immersed, take leave (visarjan) at the end of the festival.",
      hi: "हाथ जोड़कर किसी भी भूल-चूक के लिए क्षमा माँगें। प्रणाम करें; स्थायी मूर्ति हो तो केवल धन्यवाद दें; विसर्जित होने वाली मिट्टी की मूर्ति हो तो पर्व के अंत में विदा (विसर्जन) करें।",
      bn: "হাতজোড় করে কোনো ভুলত্রুটির জন্য ক্ষমা চান। প্রণাম করুন; স্থায়ী মূর্তি হলে শুধু ধন্যবাদ জানান; বিসর্জন হবে এমন মাটির মূর্তি হলে উৎসবের শেষে বিদায় (বিসর্জন) দিন।",
    },
    mantra: "आवाहनं न जानामि न जानामि विसर्जनम् । पूजां चैव न जानामि क्षमस्व परमेश्वर ॥",
  },
  prasad: {
    t: { en: "Share the prasad", hi: "प्रसाद वितरण", bn: "প্রসাদ বিতরণ" },
    d: {
      en: "Give prasad first to elders and children, then to everyone present, and take some yourself. Prasad is never thrown away; feed leftovers to birds or animals.",
      hi: "प्रसाद पहले बड़ों और बच्चों को, फिर सभी को दें और स्वयं भी लें। प्रसाद कभी फेंका नहीं जाता; बचा हुआ पक्षियों या पशुओं को दें।",
      bn: "প্রসাদ আগে বড়দের ও শিশুদের, তারপর সবাইকে দিন, নিজেও নিন। প্রসাদ কখনও ফেলা হয় না; বেঁচে গেলে পাখি বা পশুদের দিন।",
    },
  },
};

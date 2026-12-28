import type { Lang } from "./i18n";
import { HELP } from "./feeling-help";

/**
 * "How do you feel today?" on the home page: nine feelings, each with lines from the Gita and from Chanakya Niti,
 * small things to do, and stories that fit. Nothing here uses the AI.
 * The lines are short, plain versions written for this site, not translations; each links to its full verse.
 */
type L3 = [en: string, hi: string, bn: string];
type Line = [ref: string, ...L3];
export type FeelingId = "happy" | "peaceful" | "grateful" | "hopeful" | "worried" | "angry" | "sad" | "lonely" | "restless";
type Raw = { id: FeelingId; name: L3; title: L3; ask: L3; gita: Line[]; niti: Line[]; todo: L3[]; stories: string[]; care?: true };

const RAW: Raw[] = [
  {
    id: "happy", name: ["Happy", "खुश", "খুশি"], title: ["You feel happy", "आप खुश हैं", "আপনি খুশি"],
    ask: ["How can I keep my joy?", "अपनी खुशी को कैसे बनाए रखूँ?", "নিজের আনন্দ কীভাবে ধরে রাখব?"],
    gita: [
      ["10.9", "Those who think of Me and speak of Me are full of joy.", "जो मेरा चिंतन और मेरी चर्चा करते हैं, वे आनंद से भरे रहते हैं।", "যারা আমার কথা ভাবে আর আমার কথা বলে, তারা আনন্দে ভরে থাকে।"],
      ["5.21", "The joy you find within does not run out.", "जो सुख भीतर मिलता है, वह कभी घटता नहीं।", "যে সুখ অন্তরে মেলে, তা কখনও ফুরোয় না।"],
      ["18.37", "Good joy can start out hard, and end as sweet as nectar.", "सच्चा सुख शुरू में कठिन लगता है, पर अंत में अमृत जैसा होता है।", "সত্যিকারের সুখ শুরুতে কঠিন লাগে, শেষে অমৃতের মতো হয়।"],
      ["5.24", "Find your joy, your rest and your light inside.", "सुख, विश्राम और प्रकाश, तीनों अपने भीतर पाइए।", "সুখ, বিশ্রাম আর আলো, তিনটিই নিজের ভেতরে খুঁজুন।"],
      ["2.55", "One who is content within needs nothing more to be glad.", "जो अपने आप में संतुष्ट है, उसे खुश होने के लिए और कुछ नहीं चाहिए।", "যে নিজের মধ্যেই তৃপ্ত, খুশি হতে তার আর কিছু লাগে না।"],
      ["3.17", "Delight in your own self, and you lack nothing.", "जो अपने आप में आनंदित है, उसके पास कोई कमी नहीं।", "যে নিজের মধ্যেই আনন্দ পায়, তার কোনো অভাব নেই।"],
      ["6.22", "There is a joy so deep that no sorrow can shake it.", "एक सुख इतना गहरा है कि कोई दुख उसे हिला नहीं सकता।", "এমন এক গভীর সুখ আছে, কোনো দুঃখ যাকে টলাতে পারে না।"],
    ],
    niti: [
      ["8.13", "No happiness is higher than contentment.", "संतोष से बढ़कर कोई सुख नहीं।", "সন্তোষের চেয়ে বড় সুখ আর নেই।"],
      ["16.17", "Kind words please everyone. Why be poor in words?", "मीठे बोल सबको प्रसन्न करते हैं। फिर बोलने में कंजूसी क्यों?", "মিষ্টি কথায় সবাই খুশি হয়। কথায় কৃপণতা কেন?"],
      ["17.15", "When you love to help others, your own troubles melt away.", "जो सदा दूसरों का भला चाहता है, उसकी अपनी मुश्किलें मिट जाती हैं।", "যে সবসময় অন্যের ভালো চায়, তার নিজের বিপদও কেটে যায়।"],
    ],
    todo: [
      ["Share it. Call someone and make them smile too.", "इसे बाँटिए। किसी को फ़ोन करके उसे भी मुस्कुराने दीजिए।", "ভাগ করে নিন। কাউকে ফোন করে তাকেও হাসান।"],
      ["Put out some grain or water for the birds.", "चिड़ियों के लिए थोड़ा दाना या पानी रखिए।", "পাখিদের জন্য একটু দানা বা জল রাখুন।"],
      ["Sing one bhajan you love, out loud.", "अपना प्रिय भजन ज़ोर से गाइए।", "নিজের প্রিয় ভজনটি গলা ছেড়ে গান।"],
    ],
    stories: ["fruit-seller", "makhan-chor", "namdev", "kubera-feast", "baby-hanuman-sun", "rama-birth"],
  },
  {
    id: "peaceful", name: ["Peaceful", "शांत", "শান্ত"], title: ["You feel peaceful", "आपका मन शांत है", "আপনার মন শান্ত"],
    ask: ["How do I keep my peace of mind?", "मन की शांति कैसे बनाए रखूँ?", "মনের শান্তি কীভাবে ধরে রাখব?"],
    gita: [
      ["2.70", "Desires flow in like rivers, yet the ocean stays still. That is peace.", "इच्छाएँ नदियों की तरह आती हैं, पर समुद्र अचल रहता है। यही शांति है।", "ইচ্ছেরা নদীর মতো এসে মেশে, তবু সমুদ্র স্থির থাকে। এই তো শান্তি।"],
      ["2.71", "Let go of craving, walk free, and peace is yours.", "लालसा छोड़कर मुक्त चलिए, शांति आपकी है।", "লালসা ছেড়ে মুক্ত হয়ে চলুন, শান্তি আপনারই।"],
      ["12.15", "One who troubles nobody, and whom nobody can trouble, is dear to Me.", "जो किसी को कष्ट नहीं देता और जिसे कोई विचलित नहीं कर पाता, वह मुझे प्रिय है।", "যে কাউকে কষ্ট দেয় না আর যাকে কেউ বিচলিত করতে পারে না, সে আমার প্রিয়।"],
      ["5.29", "Know Me as the friend of all beings, and you find peace.", "मुझे सब प्राणियों का मित्र जानिए, शांति मिल जाएगी।", "আমাকে সকলের বন্ধু বলে জানুন, শান্তি মিলবে।"],
      ["4.39", "With faith comes knowledge, and with knowledge, deep peace.", "श्रद्धा से ज्ञान आता है और ज्ञान से गहरी शांति।", "শ্রদ্ধা থেকে জ্ঞান আসে, আর জ্ঞান থেকে গভীর শান্তি।"],
      ["12.12", "Let go of the reward, and peace follows at once.", "फल की चाह छोड़िए, शांति तुरंत आ जाती है।", "ফলের আশা ছাড়ুন, শান্তি তখনই আসে।"],
      ["5.12", "Offer up the result of your work, and rest in peace of heart.", "कर्म का फल अर्पित कर दीजिए और मन की शांति पाइए।", "কাজের ফল অর্পণ করুন, মনের শান্তি পাবেন।"],
    ],
    niti: [
      ["7.3", "Contentment is nectar. Those who run after money never taste it.", "संतोष अमृत है। धन के पीछे भागने वाले इसे कभी नहीं चखते।", "সন্তোষ হল অমৃত। টাকার পেছনে ছোটা মানুষ তার স্বাদ পায় না।"],
      ["3.11", "Where there is silence, there is no quarrel.", "जहाँ मौन है, वहाँ झगड़ा नहीं।", "যেখানে নীরবতা, সেখানে ঝগড়া নেই।"],
      ["13.13", "Nobody gets everything the heart wants. Rest in contentment.", "मन का सब कुछ किसे मिलता है? संतोष का सहारा लीजिए।", "মনের সব চাওয়া কার মেলে? সন্তোষকে আশ্রয় করুন।"],
    ],
    todo: [
      ["Close your eyes and sit still for one minute.", "आँखें बंद करके एक मिनट शांत बैठिए।", "চোখ বন্ধ করে এক মিনিট স্থির হয়ে বসুন।"],
      ["Light a diya and watch the flame for a while.", "एक दीया जलाइए और थोड़ी देर उसकी लौ देखिए।", "একটি প্রদীপ জ্বেলে কিছুক্ষণ তার শিখা দেখুন।"],
      ["Drink your next cup of tea without your phone.", "अगली चाय फ़ोन के बिना पीजिए।", "পরের চা-টা ফোন ছাড়া খান।"],
    ],
    stories: ["satyakama", "nandi", "dattatreya", "yaksha-questions", "krishna-mouth", "nachiketa"],
  },
  {
    id: "grateful", name: ["Grateful", "कृतज्ञ", "কৃতজ্ঞ"], title: ["You feel grateful", "आप कृतज्ञ हैं", "আপনি কৃতজ্ঞ"],
    ask: ["How do I thank God every day?", "रोज़ भगवान का धन्यवाद कैसे करूँ?", "রোজ ভগবানকে কীভাবে ধন্যবাদ জানাব?"],
    gita: [
      ["9.26", "A leaf, a flower, a fruit or water: given with love, I accept it.", "पत्ता, फूल, फल या जल: प्रेम से दिया हुआ मैं स्वीकार करता हूँ।", "পাতা, ফুল, ফল বা জল: ভালোবেসে দিলে আমি তা গ্রহণ করি।"],
      ["9.27", "Whatever you do, eat or give, do it as an offering to Me.", "जो भी करो, खाओ या दो, उसे मुझे अर्पण समझकर करो।", "যা করো, খাও বা দাও, আমাকে অর্পণ ভেবে করো।"],
      ["10.8", "Everything comes from Me. The wise know this and love Me.", "सब कुछ मुझसे ही आता है। यह जानकर ज्ञानी मुझे भजते हैं।", "সবকিছু আমার থেকেই আসে। এ কথা জেনে জ্ঞানীরা আমাকে ভজনা করেন।"],
      ["7.7", "All of this is strung on Me, like pearls on a thread.", "यह सब मुझमें पिरोया हुआ है, जैसे धागे में मोती।", "এই সবকিছু আমাতে গাঁথা, যেমন সুতোয় মুক্তো।"],
      ["7.8", "I am the taste in water and the light of the sun and moon.", "मैं जल में स्वाद हूँ और सूर्य-चंद्र में प्रकाश।", "আমি জলের স্বাদ, আমি সূর্য আর চাঁদের আলো।"],
      ["10.41", "Whatever is beautiful or strong shines with a spark of Me.", "जो भी सुंदर या शक्तिशाली है, वह मेरे ही तेज का अंश है।", "যা কিছু সুন্দর বা শক্তিমান, তা আমারই তেজের অংশ।"],
      ["17.20", "Give because it is right, and expect nothing back.", "देना उचित है, इसलिए दीजिए, बदले में कुछ न चाहिए।", "দেওয়া উচিত বলেই দিন, বদলে কিছু চাইবেন না।"],
    ],
    niti: [
      ["14.1", "The earth has three jewels: water, food and wise words.", "धरती पर तीन ही रत्न हैं: जल, अन्न और सुंदर वचन।", "পৃথিবীতে রত্ন তিনটিই: জল, অন্ন আর সুন্দর কথা।"],
      ["17.7", "No gift equals food and water, and no deity is higher than your mother.", "अन्न-जल जैसा कोई दान नहीं और माता से बड़ा कोई देवता नहीं।", "অন্ন-জলের মতো দান নেই, আর মায়ের চেয়ে বড় দেবতা নেই।"],
      ["17.12", "Giving makes a hand beautiful, not a bangle.", "हाथ दान से शोभा पाता है, कंगन से नहीं।", "হাত দানে সুন্দর হয়, কঙ্কণে নয়।"],
    ],
    todo: [
      ["Offer a flower or a glass of water at your shrine.", "अपने मंदिर में एक फूल या जल अर्पित कीजिए।", "ঠাকুরের কাছে একটি ফুল বা এক গ্লাস জল দিন।"],
      ["Thank your mother, or someone who raised you.", "अपनी माँ को, या जिसने आपको पाला, उन्हें धन्यवाद कहिए।", "মাকে, বা যিনি আপনাকে বড় করেছেন, তাঁকে ধন্যবাদ দিন।"],
      ["Give some food to someone who needs it today.", "आज किसी ज़रूरतमंद को थोड़ा भोजन दीजिए।", "আজ যার দরকার, তাকে একটু খাবার দিন।"],
    ],
    stories: ["tulsi-leaf", "annapurna", "sudama", "kevat", "golden-mongoose", "shravan-kumar"],
  },
  {
    id: "hopeful", name: ["Hopeful", "आशावान", "আশাবাদী"], title: ["You feel hopeful", "आपके मन में आशा है", "আপনার মনে আশা আছে"],
    ask: ["What does the Gita say about hope?", "गीता आशा के बारे में क्या कहती है?", "গীতা আশা নিয়ে কী বলে?"],
    gita: [
      ["6.40", "No one who does good ever comes to a bad end.", "भला करने वाले का कभी बुरा अंत नहीं होता।", "যে ভালো কাজ করে, তার কখনও মন্দ পরিণতি হয় না।"],
      ["2.40", "Even a little of this path saves you from great fear.", "इस मार्ग का थोड़ा-सा पालन भी बड़े भय से बचा लेता है।", "এই পথের সামান্যটুকুও বড় ভয় থেকে রক্ষা করে।"],
      ["9.31", "My devotee is never lost.", "मेरा भक्त कभी नष्ट नहीं होता।", "আমার ভক্তের কখনও বিনাশ হয় না।"],
      ["4.7", "Whenever goodness fades in the world, I come.", "जब-जब धर्म घटता है, तब-तब मैं आता हूँ।", "যখনই ধর্ম ক্ষীণ হয়, তখনই আমি আসি।"],
      ["18.78", "Where Krishna is, and where Arjuna stands ready, there is victory.", "जहाँ कृष्ण हैं और जहाँ अर्जुन तैयार खड़े हैं, वहीं विजय है।", "যেখানে কৃষ্ণ আছেন আর অর্জুন প্রস্তুত, সেখানেই জয়।"],
      ["10.10", "To those who love Me, I give the understanding that leads to Me.", "जो मुझे प्रेम से भजते हैं, उन्हें मैं मुझ तक पहुँचने की समझ देता हूँ।", "যারা ভালোবেসে আমাকে ভজে, তাদের আমি আমার কাছে পৌঁছনোর বোধ দিই।"],
      ["10.11", "I light a lamp in their hearts, and the darkness goes.", "मैं उनके हृदय में दीप जलाता हूँ और अँधेरा मिट जाता है।", "আমি তাদের হৃদয়ে প্রদীপ জ্বালাই, অন্ধকার দূর হয়।"],
    ],
    niti: [
      ["12.22", "Drop by drop, the pot is filled.", "बूँद-बूँद से घड़ा भरता है।", "ফোঁটা ফোঁটা করেই কলসি ভরে।"],
      ["6.16", "Big task or small, begin it with your whole strength, like a lion.", "काम बड़ा हो या छोटा, सिंह की तरह पूरी शक्ति से शुरू कीजिए।", "কাজ বড় হোক বা ছোট, সিংহের মতো পুরো শক্তিতে শুরু করুন।"],
      ["10.1", "To be without money is not to be poor. You may yet be rich.", "धन न होना हीनता नहीं। कल आप धनी भी हो सकते हैं।", "টাকা না থাকা মানে হীন হওয়া নয়। কাল আপনি ধনীও হতে পারেন।"],
    ],
    todo: [
      ["Light a diya and make one small promise for today.", "एक दीया जलाइए और आज के लिए एक छोटा संकल्प लीजिए।", "একটি প্রদীপ জ্বেলে আজকের জন্য একটি ছোট সংকল্প নিন।"],
      ["Write down one thing you will begin this week.", "एक काम लिखिए जो आप इस हफ़्ते शुरू करेंगे।", "একটি কাজ লিখে রাখুন, যা এই সপ্তাহে শুরু করবেন।"],
      ["Tell a friend about your plan.", "अपनी योजना किसी मित्र को बताइए।", "নিজের পরিকল্পনার কথা কোনো বন্ধুকে বলুন।"],
    ],
    stories: ["sanjeevani", "squirrel-setu", "dhruva", "valmiki", "matsya", "ganga-descends"],
  },
  {
    id: "worried", name: ["Worried", "चिंतित", "চিন্তিত"], title: ["You feel worried", "आप चिंतित हैं", "আপনি চিন্তিত"],
    ask: ["How do I stop worrying?", "चिंता करना कैसे छोड़ूँ?", "দুশ্চিন্তা করা কীভাবে ছাড়ব?"],
    gita: [
      ["18.66", "Take shelter of Me alone, and do not grieve.", "केवल मेरी शरण में आओ, शोक मत करो।", "শুধু আমার শরণ নাও, শোক কোরো না।"],
      ["9.22", "I carry what they lack, and I guard what they have.", "जो उनके पास नहीं, वह मैं देता हूँ, और जो है उसकी रक्षा करता हूँ।", "যা তাদের নেই তা আমি দিই, আর যা আছে তা রক্ষা করি।"],
      ["2.47", "Your part is the work. The result is not yours to carry.", "आपका अधिकार कर्म पर है। फल का बोझ आपका नहीं।", "আপনার অধিকার কাজে। ফলের বোঝা আপনার নয়।"],
      ["2.48", "Do your work with a steady heart, whether it succeeds or fails.", "सफलता मिले या असफलता, स्थिर मन से अपना काम कीजिए।", "সফল হোন বা বিফল, স্থির মনে নিজের কাজ করুন।"],
      ["3.30", "Hand your work over to Me, and act without fever in the mind.", "अपने कर्म मुझे सौंप दो और मन की बेचैनी छोड़कर काम करो।", "তোমার কাজ আমাকে সঁপে দাও, মনের জ্বালা ছেড়ে কাজ করো।"],
      ["18.58", "Keep your mind on Me, and My grace will carry you over every obstacle.", "मन मुझमें लगाओ, मेरी कृपा से हर बाधा पार हो जाएगी।", "মন আমাতে রাখো, আমার কৃপায় সব বাধা পেরিয়ে যাবে।"],
      ["2.38", "Gain or loss, win or lose: meet them with the same heart.", "लाभ हो या हानि, जीत हो या हार, समान मन से स्वीकार कीजिए।", "লাভ-ক্ষতি, জয়-পরাজয়: সমান মনে গ্রহণ করুন।"],
    ],
    niti: [
      ["13.2", "Do not grieve over the past or fret about the future. The wise live today.", "बीते का शोक और आगे की चिंता मत कीजिए। बुद्धिमान आज में जीते हैं।", "অতীতের শোক বা ভবিষ্যতের চিন্তা নয়। জ্ঞানীরা আজকে বাঁচেন।"],
      ["5.3", "Fear trouble only until it comes. Once it is here, face it.", "संकट से तभी तक डरिए जब तक वह आया नहीं। आ जाए तो सामना कीजिए।", "বিপদকে ভয় ততক্ষণই, যতক্ষণ সে আসেনি। এলে তার মুখোমুখি হোন।"],
      ["10.17", "If Hari looks after the whole world, why should I worry about my life?", "जब हरि सारे जगत को पालते हैं, तो मैं अपने जीवन की चिंता क्यों करूँ?", "হরি যখন গোটা জগৎ পালন করেন, আমি নিজের জীবন নিয়ে ভাবব কেন?"],
    ],
    todo: [
      ["Say one name of God, slowly, eleven times.", "भगवान का एक नाम धीरे-धीरे ग्यारह बार लीजिए।", "ভগবানের একটি নাম ধীরে ধীরে এগারো বার বলুন।"],
      ["Write the worry down. Then write the one next step.", "चिंता को लिख लीजिए। फिर बस अगला एक कदम लिखिए।", "চিন্তাটা লিখে ফেলুন। তারপর শুধু পরের একটি পদক্ষেপ লিখুন।"],
      ["Tell someone you trust what is on your mind.", "जो मन में है, वह किसी भरोसेमंद व्यक्ति को बताइए।", "মনে যা আছে, ভরসার কাউকে বলুন।"],
    ],
    stories: ["govardhan", "gajendra", "akshaya-bowl", "krishna-charioteer", "markandeya", "house-of-lac"],
  },
  {
    id: "angry", name: ["Angry", "क्रोधित", "রাগান্বিত"], title: ["You feel angry", "आपको गुस्सा आया है", "আপনার রাগ হয়েছে"],
    ask: ["How do I calm my anger?", "अपना क्रोध कैसे शांत करूँ?", "নিজের রাগ কীভাবে শান্ত করব?"],
    gita: [
      ["2.63", "From anger comes delusion, and then we forget what we know.", "क्रोध से भ्रम होता है, और फिर हम जो जानते हैं वह भी भूल जाते हैं।", "রাগ থেকে মোহ আসে, তারপর যা জানি তাও ভুলে যাই।"],
      ["5.23", "One who can bear the rush of anger is a happy person.", "जो क्रोध का वेग सह लेता है, वही सुखी है।", "যে রাগের বেগ সইতে পারে, সেই সুখী।"],
      ["16.21", "Desire, anger and greed: three doors to ruin. Leave them.", "काम, क्रोध और लोभ: विनाश के तीन द्वार। इन्हें छोड़ दीजिए।", "কাম, ক্রোধ আর লোভ: সর্বনাশের তিন দরজা। এদের ছাড়ুন।"],
      ["2.62", "Anger begins small, with something we could not let go of.", "क्रोध छोटी-सी बात से शुरू होता है, जिसे हम छोड़ नहीं पाए।", "রাগ শুরু হয় ছোট কিছু থেকে, যা আমরা ছাড়তে পারিনি।"],
      ["3.37", "Desire and anger are the real enemy, not the other person.", "असली शत्रु काम और क्रोध हैं, सामने वाला व्यक्ति नहीं।", "আসল শত্রু কামনা আর রাগ, সামনের মানুষটি নয়।"],
      ["5.26", "Peace surrounds those who have let go of anger.", "जिन्होंने क्रोध छोड़ दिया, उनके चारों ओर शांति है।", "যারা রাগ ছেড়েছে, তাদের চারপাশেই শান্তি।"],
      ["17.15", "Speak what is true, kind and helpful, and hurts no one.", "ऐसा बोलिए जो सच्चा, प्रिय और हितकारी हो, और किसी को चोट न दे।", "এমন কথা বলুন যা সত্য, প্রিয় ও মঙ্গলের, আর কাউকে আঘাত করে না।"],
    ],
    niti: [
      ["5.12", "No fire burns like anger.", "क्रोध जैसी कोई आग नहीं।", "রাগের মতো আগুন আর নেই।"],
      ["9.1", "Drink forgiveness, kindness and truth like nectar.", "क्षमा, दया और सत्य को अमृत की तरह पीजिए।", "ক্ষমা, দয়া আর সত্যকে অমৃতের মতো পান করুন।"],
      ["14.15", "The wise know when to speak, how to be kind, and how far to be angry.", "ज्ञानी जानता है कि कब बोलना है, कैसे प्रिय बनना है और कितना क्रोध करना है।", "জ্ঞানী জানেন কখন বলতে হয়, কীভাবে প্রিয় হতে হয় আর কতটা রাগতে হয়।"],
    ],
    todo: [
      ["Drink some water and take eleven slow breaths.", "थोड़ा पानी पीजिए और ग्यारह धीमी साँसें लीजिए।", "একটু জল খান আর এগারো বার ধীরে শ্বাস নিন।"],
      ["Wait an hour before you send that message.", "वह संदेश भेजने से पहले एक घंटा रुकिए।", "মেসেজটা পাঠানোর আগে এক ঘণ্টা অপেক্ষা করুন।"],
      ["Take a short walk before you answer.", "उत्तर देने से पहले थोड़ा टहल आइए।", "উত্তর দেওয়ার আগে একটু হেঁটে আসুন।"],
    ],
    stories: ["ambarisha", "krishna-kaliya", "bhima-hanuman", "kali-raktabija", "ahalya", "ganesha-moon"],
  },
  {
    id: "sad", name: ["Sad", "दुखी", "দুঃখী"], title: ["You feel sad", "आप दुखी हैं", "আপনার মন খারাপ"], care: true,
    ask: ["What does the Gita say about sadness?", "गीता दुख के बारे में क्या कहती है?", "গীতা দুঃখ নিয়ে কী বলে?"],
    gita: [
      ["2.14", "Heat and cold, joy and pain: they come and they go.", "सर्दी-गर्मी, सुख-दुख: ये आते हैं और चले जाते हैं।", "শীত-গ্রীষ্ম, সুখ-দুঃখ: এরা আসে, আবার চলে যায়।"],
      ["18.65", "Keep your heart with Me. You are dear to Me.", "अपना मन मुझमें रखो। तुम मुझे प्रिय हो।", "তোমার মন আমাতে রাখো। তুমি আমার প্রিয়।"],
      ["6.5", "Lift yourself up. Your own mind can be your friend.", "अपने आप को ऊपर उठाइए। आपका मन ही आपका मित्र बन सकता है।", "নিজেকে তুলে ধরুন। নিজের মনই আপনার বন্ধু হতে পারে।"],
      ["2.56", "A steady heart is not broken by sorrow.", "स्थिर मन दुख से टूटता नहीं।", "স্থির মন দুঃখে ভাঙে না।"],
      ["2.15", "One who stays steady in joy and pain is ready for what never ends.", "जो सुख-दुख में सम रहता है, वह अमृत के योग्य है।", "যে সুখে-দুঃখে সমান থাকে, সে অমৃতের যোগ্য।"],
      ["2.20", "The soul is never born and never dies.", "आत्मा न कभी जन्म लेती है, न मरती है।", "আত্মা কখনও জন্মায় না, কখনও মরে না।"],
      ["14.24", "Joy and sorrow, praise and blame: the wise meet them alike.", "सुख-दुख, निंदा-स्तुति: धीर पुरुष सबको समान देखता है।", "সুখ-দুঃখ, নিন্দা-প্রশংসা: ধীর মানুষ সব সমান দেখেন।"],
    ],
    niti: [
      ["3.1", "Who has never known trouble? Whose happiness has never had a break?", "किस पर संकट नहीं आया? किसका सुख सदा बना रहा?", "কার জীবনে বিপদ আসেনি? কার সুখ চিরকাল থেকেছে?"],
      ["10.20", "Grief feeds illness. Be gentle with yourself.", "शोक से रोग बढ़ते हैं। अपना ध्यान रखिए।", "শোকে রোগ বাড়ে। নিজের যত্ন নিন।"],
      ["5.20", "Everything in this world moves on. What is right stays.", "इस संसार में सब चलायमान है। केवल धर्म अटल है।", "এ জগতে সবই চলমান। শুধু ধর্মই অটল।"],
    ],
    todo: [
      ["Call someone who loves you.", "किसी ऐसे को फ़ोन कीजिए जो आपसे प्यार करता है।", "যে আপনাকে ভালোবাসে, তাকে ফোন করুন।"],
      ["Step outside and feel the sun or the breeze for five minutes.", "पाँच मिनट बाहर धूप या हवा में रहिए।", "পাঁচ মিনিট বাইরে রোদ বা হাওয়ায় দাঁড়ান।"],
      ["Listen to one gentle bhajan with your eyes closed.", "आँखें बंद करके एक शांत भजन सुनिए।", "চোখ বন্ধ করে একটি শান্ত ভজন শুনুন।"],
    ],
    stories: ["krishna-birth", "nala-damayanti", "shabari", "krishna-charioteer", "jaya-vijaya", "shakuntala"],
  },
  {
    id: "lonely", name: ["Lonely", "अकेला", "একাকী"], title: ["You feel lonely", "आप अकेला महसूस कर रहे हैं", "আপনার একা লাগছে"], care: true,
    ask: ["What does Krishna say to someone who feels lonely?", "जो अकेला महसूस करे, उससे कृष्ण क्या कहते हैं?", "যার একা লাগে, তাকে কৃষ্ণ কী বলেন?"],
    gita: [
      ["6.30", "Whoever sees Me everywhere is never lost to Me.", "जो मुझे हर जगह देखता है, वह मुझसे कभी दूर नहीं होता।", "যে আমাকে সর্বত্র দেখে, সে আমার থেকে কখনও হারায় না।"],
      ["18.61", "The Lord lives in the heart of every being.", "ईश्वर हर प्राणी के हृदय में रहते हैं।", "ঈশ্বর প্রতিটি প্রাণীর হৃদয়ে থাকেন।"],
      ["9.29", "Those who love Me are in Me, and I am in them.", "जो मुझे प्रेम से भजते हैं, वे मुझमें हैं और मैं उनमें।", "যারা ভালোবেসে আমাকে ভজে, তারা আমাতে, আর আমি তাদের মধ্যে।"],
      ["9.18", "I am the shelter, the home and the friend.", "मैं ही शरण हूँ, घर हूँ और मित्र हूँ।", "আমিই আশ্রয়, আমিই ঘর, আমিই বন্ধু।"],
      ["10.20", "I am the Self that sits in every heart.", "मैं सबके हृदय में बैठा हुआ आत्मा हूँ।", "আমি সবার হৃদয়ে থাকা আত্মা।"],
      ["15.15", "I am seated in the hearts of all.", "मैं सबके हृदय में विराजमान हूँ।", "আমি সবার হৃদয়ে বিরাজ করি।"],
      ["7.17", "I am very dear to the one who knows Me, and that one is dear to Me.", "ज्ञानी को मैं बहुत प्रिय हूँ और वह मुझे प्रिय है।", "জ্ঞানীর কাছে আমি অতি প্রিয়, আর সেও আমার প্রিয়।"],
    ],
    niti: [
      ["3.13", "Who is a stranger to one who speaks kindly?", "मीठा बोलने वाले के लिए पराया कौन है?", "যে মিষ্টি কথা বলে, তার কাছে পর কে?"],
      ["12.11", "Truth is my mother, knowledge my father, compassion my friend.", "सत्य मेरी माता है, ज्ञान पिता और दया मेरी मित्र।", "সত্য আমার মা, জ্ঞান আমার বাবা, দয়া আমার বন্ধু।"],
      ["5.15", "Far from home, what you have learned is your friend.", "परदेश में विद्या ही मित्र है।", "বিদেশে বিদ্যাই বন্ধু।"],
    ],
    todo: [
      ["Send one message to someone you miss.", "जिसकी याद आती है, उसे एक संदेश भेजिए।", "যার কথা মনে পড়ছে, তাকে একটি মেসেজ পাঠান।"],
      ["Go to a temple near you and sit among people.", "पास के मंदिर जाकर लोगों के बीच बैठिए।", "কাছের মন্দিরে গিয়ে মানুষের মাঝে বসুন।"],
      ["Say hello to a neighbour today.", "आज किसी पड़ोसी से नमस्ते कहिए।", "আজ একজন প্রতিবেশীর সঙ্গে কথা বলুন।"],
    ],
    stories: ["vibhishana", "kannappa", "mirabai", "yudhishthira-dog", "ghatotkacha", "andal"],
  },
  {
    id: "restless", name: ["Restless", "बेचैन", "অস্থির"], title: ["You feel restless", "आपका मन बेचैन है", "আপনার মন অস্থির"],
    ask: ["How can I focus my restless mind?", "अपने चंचल मन को कैसे एकाग्र करूँ?", "চঞ্চল মনকে কীভাবে একাগ্র করব?"],
    gita: [
      ["6.26", "Wherever the mind wanders, bring it back.", "मन जहाँ-जहाँ भटके, उसे वापस ले आइए।", "মন যেখানেই যাক, তাকে ফিরিয়ে আনুন।"],
      ["6.25", "Little by little, with patience, the mind grows quiet.", "धीरे-धीरे, धैर्य के साथ, मन शांत होता है।", "একটু একটু করে, ধৈর্য ধরে, মন শান্ত হয়।"],
      ["6.35", "The mind is hard to hold, but practice can train it.", "मन को थामना कठिन है, पर अभ्यास से वह सध जाता है।", "মনকে ধরে রাখা কঠিন, তবে অভ্যাসে সে বশ মানে।"],
      ["6.6", "Win over your mind, and it becomes your best friend.", "मन को जीत लीजिए, वह आपका सबसे अच्छा मित्र बन जाएगा।", "মনকে জয় করুন, সে আপনার সেরা বন্ধু হবে।"],
      ["2.58", "Draw your senses in, as a tortoise draws in its limbs.", "इंद्रियों को समेट लीजिए, जैसे कछुआ अपने अंग समेटता है।", "ইন্দ্রিয়কে গুটিয়ে নিন, যেমন কচ্ছপ নিজের অঙ্গ গুটোয়।"],
      ["2.66", "Without a steady mind there is no peace, and without peace, no joy.", "स्थिर मन के बिना शांति नहीं, और शांति के बिना सुख नहीं।", "স্থির মন ছাড়া শান্তি নেই, শান্তি ছাড়া সুখ নেই।"],
      ["6.36", "Keep trying the right way, and you will get there.", "सही ढंग से प्रयास करते रहिए, आप पहुँच जाएँगे।", "ঠিক পথে চেষ্টা করে যান, আপনি পৌঁছে যাবেন।"],
    ],
    niti: [
      ["15.10", "Time is short and learning endless. Take only what matters, as a swan takes milk.", "समय कम है और विद्या अनंत। सार ही लीजिए, जैसे हंस दूध ले लेता है।", "সময় অল্প, বিদ্যা অনন্ত। সারটুকু নিন, যেমন হাঁস দুধটুকু নেয়।"],
      ["13.11", "It is the mind that ties us, and the mind that sets us free.", "मन ही बाँधता है और मन ही मुक्त करता है।", "মনই বাঁধে, আবার মনই মুক্তি দেয়।"],
      ["4.18", "Ask yourself again and again: who am I, and what is my strength?", "बार-बार अपने से पूछिए: मैं कौन हूँ और मेरी शक्ति कितनी है?", "বারবার নিজেকে জিজ্ঞাসা করুন: আমি কে, আর আমার শক্তি কতটা?"],
    ],
    todo: [
      ["Do one mala of japa, one bead at a time.", "एक माला जप कीजिए, एक-एक मनका करके।", "এক মালা জপ করুন, একটি একটি পুঁতি করে।"],
      ["Put your phone in another room for ten minutes.", "दस मिनट के लिए फ़ोन दूसरे कमरे में रख दीजिए।", "দশ মিনিটের জন্য ফোনটা অন্য ঘরে রাখুন।"],
      ["Tidy one small corner of your home.", "घर का एक छोटा कोना सँवारिए।", "ঘরের একটি ছোট কোণ গুছিয়ে ফেলুন।"],
    ],
    stories: ["parvati-tapasya", "arjuna-bird-eye", "hanuman-leap", "ganesha-writes", "jagannath", "samudra-manthan"],
  },
];

export type Card = { ref: string; href: string; text: string };
export type Feeling = { id: FeelingId; name: string; title: string; ask: string; krishna: Card[]; chanakya: Card[]; todo: string[]; help: string[]; stories: { slug: string; title: string; minutes: number }[]; care: boolean };

const col: Record<Lang, 0 | 1 | 2> = { en: 0, hi: 1, bn: 2 };
export const FEELING_REFS = { gita: RAW.flatMap((f) => f.gita.map((l) => l[0])), niti: RAW.flatMap((f) => f.niti.map((l) => l[0])) };

/** Everything the home section needs in one language; stories come from the live library, so a hidden one never shows. */
export function feelings(lang: Lang, library: { slug: string; title: string; minutes: number }[]): Feeling[] {
  const c = col[lang];
  const by = new Map(library.map((s) => [s.slug, s]));
  const card = (path: (a: string, b: string) => string) => (l: Line): Card => { const [a, b] = l[0].split("."); return { ref: l[0], href: `/${lang}${path(a, b)}`, text: l[c + 1] }; };
  return RAW.map((f) => ({
    id: f.id, name: f.name[c], title: f.title[c], ask: f.ask[c], care: !!f.care,
    krishna: f.gita.map(card((a, b) => `/gita/${a}/${b}`)), chanakya: f.niti.map(card((a, b) => `/chanakya/${a}#v${b}`)),
    todo: f.todo.map((x) => x[c]), help: HELP[f.id].map((x) => x[c]), stories: f.stories.flatMap((s) => by.get(s) ?? []),
  }));
}

/** Everything in all three languages at once, for the mobile app (which keeps its own copy for offline use). */
export function feelingsForApp(library: { slug: string; title: Record<Lang, string>; minutes: number }[]) {
  const by = new Map(library.map((s) => [s.slug, s]));
  const three = (x: L3) => ({ en: x[0], hi: x[1], bn: x[2] });
  const line = (l: Line) => ({ ref: l[0], en: l[1], hi: l[2], bn: l[3] });
  return RAW.map((f) => ({
    id: f.id, care: !!f.care, name: three(f.name), title: three(f.title), ask: three(f.ask), gita: f.gita.map(line), niti: f.niti.map(line),
    todo: f.todo.map(three), help: HELP[f.id].map(three), stories: f.stories.flatMap((s) => { const x = by.get(s); return x ? [{ slug: s, title: x.title, minutes: x.minutes }] : []; }),
  }));
}
export const isFeeling = (x: unknown): x is FeelingId => RAW.some((f) => f.id === x);
/** What Shree AI reads for a feeling: verses that speak to it, and the stories that fit. */
export const feelingPins = (id: FeelingId) => { const f = RAW.find((x) => x.id === id)!; return { name: f.name[0], refs: [...f.gita.slice(0, 4).map((l) => `BG ${l[0]}`), ...f.niti.map((l) => `CHANAKYA ${l[0]}`)], stories: f.stories, care: !!f.care }; };

const T = {
  en: { help: "Shree AI suggests", stories: "Stories for this feeling", orQ: "Or start with a question", tell: "Tell Shree AI what happened", h: "How do you feel today?", sub: "Tap one. Krishna and Chanakya have something for you.", own: "Or ask in your own words", askL: "Your question", go: "Ask", change: "Change", who: "Who speaks", krishna: "Krishna", chanakya: "Chanakya", gita: "From Bhagavad Gita", niti: "From Chanakya Niti", next: "Next card", share: "Share this card", todo: "One small thing to do", story: "A story for this", min: "min", more: "Ask Shree AI about this", care: "If this feeling stays, please talk to someone you trust.", back: "Back", copied: "Copied" },
  hi: { help: "श्री AI के सुझाव", stories: "इस भाव के लिए कथाएँ", orQ: "या किसी प्रश्न से शुरू कीजिए", tell: "श्री AI को बताइए क्या हुआ", h: "आज आप कैसा महसूस कर रहे हैं?", sub: "एक चुनिए। कृष्ण और चाणक्य के पास आपके लिए कुछ है।", own: "या अपने शब्दों में पूछिए", askL: "आपका प्रश्न", go: "पूछें", change: "बदलें", who: "कौन कह रहे हैं", krishna: "कृष्ण", chanakya: "चाणक्य", gita: "भगवद्गीता से", niti: "चाणक्य नीति से", next: "अगला कार्ड", share: "यह कार्ड भेजें", todo: "एक छोटा-सा काम", story: "इसके लिए एक कथा", min: "मिनट", more: "श्री AI से इस पर पूछें", care: "यह भाव बना रहे, तो किसी भरोसेमंद व्यक्ति से ज़रूर बात कीजिए।", back: "वापस", copied: "कॉपी हो गया" },
  bn: { help: "শ্রী AI-এর পরামর্শ", stories: "এই মনের জন্য গল্প", orQ: "বা একটি প্রশ্ন দিয়ে শুরু করুন", tell: "শ্রী AI-কে বলুন কী হয়েছে", h: "আজ আপনার মন কেমন?", sub: "একটি বাছুন। কৃষ্ণ আর চাণক্য আপনাকে কিছু বলবেন।", own: "বা নিজের কথায় জিজ্ঞাসা করুন", askL: "আপনার প্রশ্ন", go: "জিজ্ঞাসা করুন", change: "বদলান", who: "কে বলছেন", krishna: "কৃষ্ণ", chanakya: "চাণক্য", gita: "ভগবদ্গীতা থেকে", niti: "চাণক্য নীতি থেকে", next: "পরের কার্ড", share: "এই কার্ড পাঠান", todo: "একটি ছোট কাজ", story: "এর জন্য একটি গল্প", min: "মিনিট", more: "শ্রী AI-কে এ নিয়ে জিজ্ঞাসা করুন", care: "এই মন খারাপ থেকে গেলে, ভরসার কারও সঙ্গে কথা বলুন।", back: "ফিরে যান", copied: "কপি হয়েছে" },
} satisfies Record<Lang, Record<string, string>>;
export type FeelT = (typeof T)["en"];
export const feelT = (lang: Lang): FeelT => T[lang];
